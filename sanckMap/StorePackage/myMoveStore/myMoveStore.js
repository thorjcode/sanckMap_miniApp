// StorePackage/myMoveStore/myMoveStore.js
const app = getApp()
const db = wx.cloud.database()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    notice: '', // 默认公告信息
    goods1: [],
    goods2: [],
    goods3: [],
    goods4: [],
    goods5: [],
    goods6: [],
    StoreId:'',
    total:'',//被收藏数
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    console.log('我的移动店铺的onLoad执行了')
    this.isMerchants()
    this.getNotice()

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    console.log('我的移动店铺noShow执行了')
    this.setData({
      goods1: [],
      goods2: [],
      goods3: [],
      goods4: [],
      goods5: [],
      goods6: [],
    })
    let openId = app.globalData.openid
    db.collection('UserList').where({
      '_openid':openId
    })
    .get({
      success:res =>{
        console.log('查询成功',res,res.data[0]._id,)
        if(res.errMsg == "collection.get:ok"){
          this.setData({
            StoreInfo:res.data,
            StoreId:res.data[0]._id,
            goods1: res.data[0].goods1,
            goods2: res.data[0].goods2,
            goods3: res.data[0].goods3,
            goods4: res.data[0].goods4,
            goods5: res.data[0].goods5,
            goods6: res.data[0].goods6,
          })
          this.getCollectionCount()
        }
      },
      fail:err =>{
        console.log('查询失败',err)
      }
    })
  },


    // 获取滚动公告数据
    getNotice() {
      db.collection('NoticeInfo')
        .field({
          merchantsNotice: true,
        })
        .get({
          success: res => {
            if (res.errMsg == "collection.get:ok") {
              if (res.data[0].merchantsNotice.length > 0) {
                console.log('走noticeTop的if')
                this.setData({
                  merchantsNotice: res.data[0].merchantsNotice
                })
              }else{
                console.log('走noticeTop的else')
                this.setData({
                  merchantsNotice:'【小吃地图】：欢迎尊敬的商家，如有什么地方不清楚的可以联系我们，我们很高兴为您服务'
                })
              }
            }
          },
          fail: err => {
            console.log('刷新滚动公告信息失败', err)
          }
        })
    },
  
// 当前身份状态
isMerchants(){
  db.collection('UserList').where({
    'moveMerchants':true
  }).count({
    success: res => {
      console.log('查询身份成功',res,res.total)
      if (res.errMsg == "collection.count:ok" && res.total > 0) {
        this.setData({
          switchStatus: true,
        })
      }else{
        this.setData({
          switchStatus: false,
        })
      }
    },
    fail: err => {}
  })

},

  //查询收藏数
  getCollectionCount() {
    let StoreId = this.data.StoreId
    console.log('商店id',StoreId)
    db.collection('Collections').where({
      'CollectionId': StoreId
    }).count({
      success: res => {
        console.log('查询被收藏数成功',res,res.total)
        if (res.errMsg == "collection.count:ok") {
          this.setData({
            total: res.total
          })
        }
      },
      fail: err => {}
    })
  },
  /**
   * 选择商品
   */
  chooseGoods(){
    wx.navigateTo({
      url: '../chooseGoods/chooseGoods',
    })
  },

  // 切换身份

  switchStatus(e) {
    console.log('点击了switch', e)
    let id = e.currentTarget.dataset.id
    let value = e.detail.value
    if (value) {
      console.log('修改为true')
      db.collection('UserList').doc(id).update({
        data: {
          moveMerchants: true,
        },
        success: res => {
          console.log('切换身份成功', res)
          if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
            this.setData({
              switchStatus: true,
            })
            this.isMerchants()
          }
        },
        fail: err => {
          console.log('切换身份失败', err)
          this.isMerchants()
        }
      })
    } else {
      console.log('修改为flase')
      db.collection('UserList').doc(id).update({
        data: {
          moveMerchants: false,
        },
        success: res => {
          console.log('切换身份成功', res)
          if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
            this.setData({
              switchStatus: false,
            })
            this.isMerchants()
          }
        },
        fail: err => {
          console.log('切换身份失败', err)
          this.isMerchants()
        }
      })
    }
  },

})