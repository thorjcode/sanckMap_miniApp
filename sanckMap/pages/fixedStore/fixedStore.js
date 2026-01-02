// pages/fixedStore/fixedStore.js
const db = wx.cloud.database();
const app = getApp();
const _ = db.command;

Page({

  /**
   * 页面的初始数据
   */
  data: {
    muteKey:false,//声音默认是开启
    innerAudioContext:'',//播放实例
    longitude: "",
    latitude: "",
    markers: [],
    ClickAccount: 0,
    notice: '欢迎使用【小吃地图】：是一款能显示你附近美食店的小程序，点击图标可导航去该美食店，从此不怕找不到干饭的地方了', // 默认公告信息
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    console.log('附近美食页面的onLoad执行了')

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    console.log('附近美食页面的onShow执行了')
    
    let innerAudioContext = wx.createInnerAudioContext()//创建普通播放实例
    this.setData({
      innerAudioContext,
    })
    this.getLocation()
  },

  /**
   * 生命周期函数--页面隐藏
   */
  onHide: function () {
    console.log('附近美食页面的onHide执行了')

    clearInterval(this.interval)//清除计时器

    this.data.innerAudioContext.stop();//页面切换暂停播放
  },


  //声音开关
  muteKey(){  
    if(this.data.muteKey){
      this.setData({
        muteKey:false,
      })
    }else{
      this.setData({
        muteKey:true,
      })
    }
  },


  // 获取位置信息
  getLocation() {
    wx.getLocation({
      type: 'gcj02',
      success: res => {
        const longitude = Number(res.longitude) // 经度
        const latitude = Number(res.latitude) // 纬度 
        console.log('获取初始经纬度', longitude, latitude)
        this.setData({
          latitude,
          longitude
        });
        this.getNearMerchants()
      },
      fail: res => {
        //console.log('授权位置信息失败：', res)
        wx.showModal({
          title: "申请授权位置信息",
          content: "需要手动打开获取位置信息！如果还是不能使用定位功能，请关闭5G模式，再重试！",
          confirmText: "去设置",
          success: res => {
            if (res.confirm) {
              wx.openSetting()
            }
          }
        })
      }
    })
  },

  /**
   * 查询附近商家
   */
  getNearMerchants() {
    //console.log('执行了查询附近商家')
    let longitude = this.data.longitude //自己的位置
    let latitude = this.data.latitude
    db.collection('FixedStore').where({
      fixedMerchants: true,
        location: _.geoNear({
          geometry: db.Geo.Point(longitude, latitude),
          minDistance: 0,
          maxDistance: 3000,
        }),
      })
      .get()
      .then(res => {
        console.log('查询到附近定点店铺成功', res,res.data.length)
        let data = res.data;
        let result = [];
        if (data.length) {
          for (let i = 0; i < data.length; i++) {
            let StoreName = data[i].StoreName
            result.push({
              iconPath: '../image/fixed_store.png', // 图标
              id: data[i]._id,
              latitude: data[i].latitude, //商家位置
              longitude: data[i].longitude,
              width: 50, // 图标大小
              height: 50,
              callout:{	// 气泡
                content:`${StoreName}`,
                color:'#666666',
                bgColor: '#fff',
                fontSize:14,
                textAlign: 'center',
                borderRadius:5,
                borderWidth:1,
                borderColor:'#fff',
                padding:5,
                display:'ALWAYS'
              }
            });
          }
          if(this.data.muteKey == false){
            this.data.innerAudioContext.autoplay = true
            this.data.innerAudioContext.src = 'pages/mp3/have_store.mp3'
            this.data.innerAudioContext.onPlay(() => {
              console.log('开始播放有美食店')
            })
          }
          this.setData({
            markers: result,//数组类型
            notice: '【系统提示】：你附近有好多美食店，赶快去看看有什么好吃的吧'
          });

        } else {

          if(this.data.muteKey == false){
            this.data.innerAudioContext.autoplay = true
            this.data.innerAudioContext.src = 'pages/mp3/no_store.mp3'
            this.data.innerAudioContext.onPlay(() => {
              console.log('开始播放暂时没有美食店')
            })
          }

          this.setData({
            notice: '【系统提示】：你附近暂时没有美食店...'
          })

          this.interval = setInterval(() => { // 30秒后显示默认公告信息
            this.setData({
              notice: '欢迎使用【小吃地图】：这是一款能显示你附近美食店的小程序，点击图标可导航去该美食店，从此不怕找不到干饭的地方了', // 默认公告信息
            })
          }, 30000);
        }

      })

      .catch(err => {
        console.log('查询附近定点商家失败', err)
        this.setData({
          notice: '欢迎使用【小吃地图】：是一款能显示你附近美食店的小程序，点击图标可导航去该美食店，从此不怕找不到干饭的地方了', // 默认公告信息
        })
      })
  },

  /**
   * 点击地图上的商家图标进入商家详情页面
   */
  markertap(e) {
    console.log('点击附近美食地图mark', e)

    // 工具调试，因为marker是数组，所以点击mark时不能获取到点击的具体id，所以在xml绑定了一个固定id,
    //用手机调试的时候，把这个注释掉
    wx.navigateTo({
      url: '/pages/fixedDetail/fixedDetail?id=' + e.currentTarget.dataset.id
    })

    // 真机调试，可以动态获取到点击mark的id
    // wx.navigateTo({
    //   url: '/pages/fixedDetail/fixedDetail?id=' + e.detail.markerId
    // })
  },


  useTips() {
    wx.showModal({
      title: "使用提示",
      content: "地图页面会显示你附近的美食店，点击图标可进入商家详情页面，可导航去该美食店",
      confirmText: '确定',
      confirmColor: '#FA805C',
      cancelText: '取消',
      cancelColor: '#7CCD7D',
      success: res => {
        if (res.confirm) {
          wx.showModal({
            title: "关于本软件",
            content: "“小吃地图”是一款能“显示/提示”你附近美食店的小程序，从此不再和美食擦肩而过，如果你感觉有用请分享给你的小伙伴吧",
            confirmText: '确定',
            confirmColor: '#FA805C',
            cancelText: '取消',
            cancelColor: '#7CCD7D',
            success: res => {
              if (res.confirm) {}
            }
          })
        }
      }
    })
  },

  //回到自己的可视范围
  MyLocation() {
    let mpCtx = wx.createMapContext("map");
    mpCtx.moveToLocation();
  },

  /**
   * 用户点击右上角分享
   */
  //分享给朋友
  onShareAppMessage: function () {
    return {
      title: '有了小吃地图从此不再和美食擦肩而过 ye~耶',
    }
  },
  //分享朋友圈
  onShareTimeline: function (res) {
    var share_notice = this.data.notice
    return {
      title: '有了小吃地图从此不再和美食擦肩而过 ye~耶',
      query: share_notice,
    }
  }
})