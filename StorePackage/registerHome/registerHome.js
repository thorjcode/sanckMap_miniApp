// StorePackage/registerHome/registerHome.js
const app = getApp()
const db = wx.cloud.database()
Page({

  /**
   * 页面的初始数据
   */
  data: {

  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    console.log('注册首页的onLoad执行了')

  },


  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    console.log('注册首页的onShow执行了')

  },

  // 点击跳转
  NavigateMove() {
    let openId = app.globalData.openid
    db.collection('UserList').where({
        '_openid': openId,
        'moveAudit':true
      })
      .count({
        success:res =>{
          if(res.errMsg == "collection.count:ok" && res.total > 0){
            wx.navigateTo({
              url: '../myMoveStore/myMoveStore',
            })
          }else{
            wx.navigateTo({
              url: '../registerMove/registerMove',
            })
          }
        }
      })
  },

    // 点击跳转
    NavigateFixed() {
      let openId = app.globalData.openid
      db.collection('FixedStore').where({
          '_openid': openId,
          'fixedAudit':true
        })
        .count({
          success:res =>{
            if(res.errMsg == "collection.count:ok" && res.total > 0){
              wx.navigateTo({
                url: '../myFixedStore/myFixedStore',
              })
            }else{
              wx.navigateTo({
                url: '../registerFixed/registerFixed',
              })
            }
          }
        })
    },
})