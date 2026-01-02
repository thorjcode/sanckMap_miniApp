// StorePackage/myFixedStore/myFixedStore.js
const app = getApp()
const db = wx.cloud.database()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    notice: '', // 默认公告信息
    StoreId:'',//该商店id
    total:'',//被收藏数
    fixedStoreInfo:'',
    bannerImg:[],
    goods1: [],
    goods2: [],
    goods3: [],
    goods4: [],
    goods5: [],
    goods6: [],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    console.log('我的定点商店onLoad执行了')
    this.getNotice()
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    console.log('我的定点noShow执行了')
    this.setData({
      bannerImg:[],
      goods1: [],
      goods2: [],
      goods3: [],
      goods4: [],
      goods5: [],
      goods6: [],
    })
    let openId = app.globalData.openid
    db.collection('FixedStore').where({
      '_openid':openId
    })
    .get({
      success:res =>{
        console.log('查询定点商家成功',res,res.data[0]._openid,)
        if(res.errMsg == "collection.get:ok"){
          console.log('走if')
          this.setData({
            StoreId:res.data[0]._id,
            fixedStoreInfo:res.data,
            bannerImg: res.data[0].bannerImg,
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
  

  //查询收藏数
  getCollectionCount() {
    let StoreId = this.data.StoreId
    console.log('要查询商店的id',StoreId)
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
   * 添加轮播图
   */
  chooseSwiper(){
    wx.navigateTo({
      url: '../addBanner/addBanner',
    })
  },

  /**
   * 选择商品
   */
  chooseGoods(){
    wx.navigateTo({
      url: '../fixedChooseGoods/fixedChooseGoods',
    })
  },
})