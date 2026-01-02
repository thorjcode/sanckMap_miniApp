// Adminpackage/StoreHome/StoreHome.js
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
    //console.log('onLoad执行了', )
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function (options) {
    //console.log('onShow执行了', )

  },

  // 点击跳转
  Navigate: function (e) {
    let url = e.currentTarget.dataset.url
    wx.navigateTo({
      url: `${url}`,
    })
  },

})