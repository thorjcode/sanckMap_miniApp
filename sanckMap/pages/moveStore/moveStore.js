// pages/moveStore/moveStore.js

const db = wx.cloud.database();
const app = getApp();
const _ = db.command;
Page({

  /**
   * 页面的初始数据
   */
  data: {
    muteKey: false, //声音默认是开启
    innerAudioContext:"",
    longitude: "",
    latitude: "",
    markers: [],
    ClickAccount: 0,
    notice: '欢迎使用【小吃地图】：这是一款能显示你附近卖小吃商家的小程序，让你预先知道有什么商家经过你附近，如果你想购买就可以先去等待商家,从此不再和美食擦肩而过', // 默认公告信息
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    console.log('在线商家页面的onLoad执行了')
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    console.log('在线商家页面的onShow执行了')

    this.getLocation()
  },

  /**
   * 生命周期函数--页面隐藏
   */
  onHide: function () {
    console.log('在线商家页面的onHide执行了')

    clearInterval(this.interval) //清除计时器
    this.data.innerAudioContext.stop(); //页面切换暂停播放
  },


  //声音开关
  muteKey() {
    if (this.data.muteKey) {
      this.setData({
        muteKey: false,
      })
    } else {
      this.setData({
        muteKey: true,
      })
    }
  },

  // 获取位置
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
        this.getUserInfo();
      },
      fail: res => {
        console.log('授权位置信息失败：', res)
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

  //获取用户信息
  getUserInfo() {
    let openId = app.globalData.openid
    db.collection('UserList').where({
      '_openid': openId
    }).get({
      success: res => {
        console.log('获取用户信息成功', res, res.errMsg, res.data.length)
        if (res.errMsg == "collection.get:ok" && res.data.length > 0) {
          if (res.data[0].moveMerchants == true) {
            console.log('是商家')
            this.merchants()
          }
          if (res.data[0].moveMerchants == false) {
            console.log('是登录的普通用户')
            this.Users()
            wx.stopLocationUpdate({
              success: res => {
                console.log('关闭实时获取位置信息成功')
              }
            })
            clearInterval(this.interval) //清除计时器
          }
        } else {
          console.log('是未登录的普通用户')
          this.getNearMerchants() //直接去查询附近的商家
        }
      },
      fail: err => {
        console.log('获取用户信息失败', err)
      }
    })
  },

  // 登录的普通用户
  Users() {
    let openId = app.globalData.openid
    let longitude = this.data.longitude
    let latitude = this.data.latitude
    db.collection('UserList').where({
        '_openid': openId
      })
      .get({
        success: res => {
          let UserId = res.data[0]._id
          db.collection('UserList').doc(UserId).update({
            data: {
              longitude: longitude,
              latitude: latitude,
              location: db.Geo.Point(longitude, latitude)
            },
            success: res => {
              console.log('更新登录用户位置成功', res.errMsg)
              if (res.errMsg == "document.update:ok") {
                this.getNearMerchants() //商家查询附近的商家
              }
            },
            fail: err => {
              console.log('更新数据库位置失败', err)
            }
          })
        }
      })
  },

  //商家
  merchants() {
    return new Promise((resolve, reject) => {
      let _locationChangeFn = (res) => {
        console.log('实时位置变动', res.longitude)
        console.log('实时位置变动', res.latitude)
        const longitude = Number(res.longitude) // 经度
        const latitude = Number(res.latitude) // 纬度 
        this.setData({
          longitude,
          latitude
        })
        wx.offLocationChange(_locationChangeFn)
        this.interval = setInterval(() => { // 每隔15秒自动上传一次商家当前位置信息
          this.updateMerchantsLocation();
        }, 15000);
      }
      wx.startLocationUpdateBackground({
        success: (res) => {
          console.log('开启前后台实时获取位置成功')
          wx.onLocationChange(_locationChangeFn)
          resolve()
        },
        fail: (err) => {
          console.log('前后台时接收位置消息失败', err)
          reject()
          wx.showModal({
            title: "申请授权位置信息",
            content: "你是商家需要授权后台获取位置信息",
            confirmText: "去设置",
            success: res => {
              if (res.confirm) {
                wx.openSetting()
              }
            }
          })
        }
      })
    })
  },

  /**
   * 
   * 更新商家的位置
   */
  updateMerchantsLocation() {
    let openId = app.globalData.openid
    let longitude = this.data.longitude
    let latitude = this.data.latitude
    console.log('要上传移动商家的经度', longitude, typeof longitude)
    console.log('要上传移动商家的纬度', latitude, typeof latitude)
    db.collection('UserList').where({
        '_openid': openId
      })
      .get({
        success: res => {
          let Id = res.data[0]._id
          db.collection('UserList').doc(Id).update({
            data: {
              longitude: longitude,
              latitude: latitude,
              location: db.Geo.Point(longitude, latitude)
            },
            success: res => {
              console.log('更新商家位置成功', res.errMsg)
              if (res.errMsg == "document.update:ok") {
                this.getNearUsers() //商家查询附近的客户
              }
            },
            fail: err => {
              console.log('更新数据库位置失败', err)
            }
          })
        }
      })
  },

  /**
   * 商家查询附近的客户
   */
  getNearUsers() {
    console.log('执行了查询附近客户')
    let longitude = this.data.longitude //自己的位置
    let latitude = this.data.latitude
    db.collection('UserList').where({
        moveMerchants: false,
        location: _.geoNear({
          geometry: db.Geo.Point(longitude, latitude),
          minDistance: 0,
          maxDistance: 1000,
        }),
      })
      .get()
      .then(res => {
        console.log('查询到附近客户成功', res, res.data.length)
        if (res.data.length > 0) {

          if (this.data.muteKey == false) {

            let innerAudioContext = wx.createInnerAudioContext() //创建普通播放实例
            this.setData({
              innerAudioContext
            })
            innerAudioContext.autoplay = true
            innerAudioContext.src = 'pages/mp3/have_guest.mp3'
            innerAudioContext.onPlay(() => {
              console.log('开始播放---有客户')
            })
          }

          this.setData({
            notice: '【系统提示】：你附近有人可能要买东西，请注意查看'
          })

        } else {
          this.setData({
            notice: '【系统提示】：你附近暂时没有客户...'
          })
        }
      })
      .catch(err => {
        console.log('查询到附近客户失败', err)
      })
  },


  /**
   * 查询附近商家
   */
  getNearMerchants() {
    console.log('执行了查询附近商家')
    let longitude = this.data.longitude //自己的位置
    let latitude = this.data.latitude
    db.collection('UserList').where({
        moveMerchants: true,
        location: _.geoNear({
          geometry: db.Geo.Point(longitude, latitude),
          minDistance: 0,
          maxDistance: 3000,
        }),
      })
      .get()
      .then(res => {
        console.log('查询到附近商家成功', res, res.data.length)
        let data = res.data;
        let result = [];
        if (data.length) {
          for (let i = 0; i < data.length; i++) {
            let StoreName = data[i].StoreName
            result.push({
              iconPath: '../image/snack_cart.png', // 图标
              id: data[i]._id,
              latitude: data[i].latitude, //商家位置
              longitude: data[i].longitude,
              width: 50, // 图标大小
              height: 50,
              callout: { // 气泡
                content: `${StoreName}`,
                color: '#666666',
                bgColor: '#fff',
                fontSize: 14,
                textAlign: 'center',
                borderRadius: 5,
                borderWidth: 1,
                borderColor: '#fff',
                padding: 5,
                display: 'ALWAYS'
              }
            });
          }
          this.setData({
            markers: result
          });

          if (this.data.muteKey == false) {
            let innerAudioContext = wx.createInnerAudioContext() //创建普通播放实例
            this.setData({
              innerAudioContext
            })
            innerAudioContext.autoplay = true
            innerAudioContext.src = 'pages/mp3/have_merchants.mp3'
            innerAudioContext.onPlay(() => {
              console.log('开始播放---有商家')
            })
          }

          this.setData({
            notice: '【系统提示】：你附近即将有商家经过，请注意查看'
          })

        } else {

          if (this.data.muteKey == false) {
            let innerAudioContext = wx.createInnerAudioContext() //创建普通播放实例
            this.setData({
              innerAudioContext
            })
            innerAudioContext.autoplay = true
            innerAudioContext.src = 'pages/mp3/no_merchants.mp3'
            innerAudioContext.onPlay(() => {
              console.log('开始播放---没有商家')
            })
          }

          this.setData({
            notice: '【系统提示】：你附近暂时没有商家...'
          })
        }
      })
      .catch(err => {
        console.log('查询到附近商家失败', err)
      })
  },


  /**
   * 点击地图上的商家图标进入商家详情页面
   */
  markertap(e) {
    console.log('点击在线商家地图mark', e)

    // 工具调试，因为marker是数组，所以点击mark时不能获取到点击的具体id，所以在xml绑定了一个固定id,
    //用手机调试的时候，把这个注释掉
    wx.navigateTo({
      url: '/pages/moveDetail/moveDetail?id=' + e.currentTarget.dataset.id
    })

    // 真机调试，可以动态获取到点击mark的id
    // wx.navigateTo({
    //   url: '/pages/moveDetail/moveDetail?id=' + e.detail.markerId
    // })
  },

  useTips() {
    wx.showModal({
      title: "使用提示",
      content: "地图页面会显示你附近卖小吃的商家，点击图标可进入商家详情页面，可提前预约商家购买商品",
      confirmText: '确定',
      confirmColor: '#FA805C',
      cancelText: '取消',
      cancelColor: '#7CCD7D',
      success: res => {
        if (res.confirm) {
          wx.showModal({
            title: "关于本软件",
            content: "“小吃地图”是一款能“显示/提示”你附近卖小吃商家的小程序，从此不再和美食擦肩而过，如果你感觉有用请分享给你的小伙伴吧",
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