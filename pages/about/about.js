// pages/about/about.js
const db = wx.cloud.database()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    sponsor: [],
    wxPay: [],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    db.collection('sponsor').where({
      'openSponsor': true
    }).get({
      success: (res) => {
        //console.log('查询赞助成功', res.data)
        if (res.errMsg == "collection.get:ok") {
          if (res.data.length > 0) {
            //console.log('显示赞助')
            this.setData({
              sponsor: res.data,
              wxPay: res.data[0].wxPay
            })
          }
        }
      },
      fail: (err) => {
        //console.log('查询赞助失败', err)
      }
    })
  },

  // 放大照片
  ViewImage(e) {
    let wxPay = []
    //console.log('点击了放大图片', wxPay)
    wxPay.push(this.data.wxPay)
    wx.previewImage({
      urls: wxPay,
      current: e.currentTarget.dataset.url
    });
  },


  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage: function () {

  }
})