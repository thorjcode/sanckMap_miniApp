// pages/fixedDetail/fixedDetail.js
const app = getApp()
const db = wx.cloud.database()
const {
  formatTime
} = require("../../utils/util.js")
Page({

  /**
   * 页面的初始数据
   */
  data: {
    UserLogin: false,
    hasCollection: false, // 收藏状态，默认为否
    interval: 2000, //轮播图切换时间
    openId: '',
    StoreId: '', //店铺id
    total: "", //收藏数
    bossPhone: '', //店铺电话
    StoreName: '', //分享时的标题
    StoreIntro: '', //店铺简介
    AddressName: '', //店铺地址
    Storelatitude: '', //店铺位置
    Storelongitude: '',
    StoreInfo: [],
    bannerImg: [],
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
    let StoreId = options.id
    console.log('从地图传过来的商店id', StoreId)

    // 获取全局变量
    app.isLogin()
    let openId = app.globalData.openid
    let UserLogin = app.globalData.UserLogin
    console.log('全局登录状态',UserLogin)
    this.setData({
      StoreId,
      openId,
      UserLogin,
    })
    this.getStoreInfo()
    this.getCollection()
    this.getCollectionCount()
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function (options) {
  },

  //查询商店信息
  getStoreInfo() {
    let StoreId = this.data.StoreId
    console.log('查询商店的id',StoreId)
    db.collection('FixedStore').where({
        '_id': StoreId
      })
      .get({
        success: res => {
          console.log('查询商店成功', res)
          if (res.errMsg == "collection.get:ok") {
            this.setData({
              StoreInfo: res.data,
              bossPhone: res.data[0].bossPhone,
              StoreName: res.data[0].StoreName,
              StoreIntro: res.data[0].StoreIntro,
              Storelatitude: res.data[0].latitude,
              Storelongitude: res.data[0].longitude,
              AddressName: res.data[0].AddressName,
              bannerImg: res.data[0].bannerImg,
              goods1: res.data[0].goods1,
              goods2: res.data[0].goods2,
              goods3: res.data[0].goods3,
              goods4: res.data[0].goods4,
              goods5: res.data[0].goods5,
              goods6: res.data[0].goods6,
            })
          }
        },
        fail: err => {
          console.log('查询商店失败', err)
        }
      })
  },


  // 检查自己是否已经收藏
  getCollection() {
    let openId = this.data.openId
    let StoreId = this.data.StoreId
    db.collection('Collections')
      .where({
        '_openid': openId,
        'CollectionId': StoreId
      })
      .count({
        success: res => {
          if (res.errMsg == "collection.count:ok") {
            if (res.total > 0) {
              this.setData({
                hasCollection: true // 已收藏
              })
            }
          }
        },
        fail: err => {
          //console.log("检查是否已经收藏失败", err)
        }
      })
  },

  //查询收藏数
  getCollectionCount() {
    let StoreId = this.data.StoreId
    db.collection('Collections').where({
      'CollectionId': StoreId
    }).count({
      success: res => {
        if (res.errMsg == "collection.count:ok") {
          this.setData({
            total: res.total
          })
        }
      },
      fail: err => {}
    })
  },

  // 收藏
  collection() {
    // 检查登录状态
    if (this.data.UserLogin) {
      // 如果已收藏，终止，防止重复收藏
      if (this.data.hasCollection) {
        wx.showToast({
          title: '已收藏',
          duration: 1000,
          icon: 'none'
        })
        return
      }
      // 未收藏，开始收藏
      db.collection('Collections')
        .add({
          data: {
            CollectionId: this.data.StoreId,
            phone: this.data.bossPhone,
            StoreName: this.data.StoreName,
            StoreIntro: this.data.StoreIntro,
            AddressName: this.data.AddressName,
            storeType: '定点店铺',
            CollectionTime: formatTime(new Date())
          },
          success: res => {
            if (res.errMsg == "collection.add:ok") {
              this.setData({
                hasCollection: true
              })
              wx.showToast({
                title: '收藏成功',
                mask: true,
                duration: 1000,
                icon: 'success'
              })
              this.getCollectionCount()
            }
          },
          fail: err => {
            wx.showToast({
              title: '网络错误！收藏失败',
              duration: 1000,
              icon: 'none'
            })
          }
        })
    } else {
      wx.showToast({
        title: '请先登录后再收藏！',
        icon: 'none',
        duration: 1000,
      })
      this.setData({
        hasCollection: false
      })
    }
  },

  // 导航
  navRoad() {
    wx.openLocation({
      latitude: this.data.Storelatitude,
      longitude: this.data.Storelongitude,
      name: this.data.StoreName,
      address: this.data.AddressName,
      scale: 17
    })
  },


  // 预约
  openActionSheet(e) {
    wx.showActionSheet({
      itemList: ['电话预约', '添加通讯录'],
      success: res => {
        if (res.tapIndex == 0) {
          this.CallPhone(e) // 打电话
        }
        if (res.tapIndex == 1) {
          this.addPhoneContact(e) //添加到通讯录
        }
      },
      fail: err => {
        console.log(err.errMsg)
      }
    })
  },
  // 打电话
  CallPhone(e) {
    console.log('点击了拨打电话', e, e.currentTarget.dataset.phone)
    let phoneNumber = e.currentTarget.dataset.phone
    wx.showModal({
      title: '温馨提示',
      content: `是否拨打${phoneNumber}号码？`,
      confirmText: '确定拨打',
      confirmColor: '#0081ff',
      cancelText: '取消',
      cancelColor: '#acb5bd',
      success: res => {
        if (res.confirm) {
          wx.makePhoneCall({
            phoneNumber: phoneNumber,
          })
        }
      },
      fail: err => {}
    })

  },
  //添加到通讯录
  addPhoneContact(e) {
    console.log('点击了添加通讯录', e, e.currentTarget.dataset.phone,e.currentTarget.dataset.storename)
    let phone = e.currentTarget.dataset.phone
    let StoreName = e.currentTarget.dataset.storename
    let address = e.currentTarget.dataset.address
    wx.addPhoneContact({
      firstName: StoreName,//名字
      mobilePhoneNumber: phone, //联系人手机号
      remark: address,//备注
    })
  },

      /**
     * 页面上拉触底事件的处理函数
     */
    onReachBottom: function () {
  },

  /**
   * 用户点击右上角分享
   */
  //分享给朋友
  onShareAppMessage: function () {
    var share_title = this.data.StoreName
    return {
      title: share_title,
    }
  },
})