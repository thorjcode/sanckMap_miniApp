// StorePackage/fixedGoodsList/fixedGoodsList.js
const app = getApp()
const db = wx.cloud.database()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    page: 0,
    total: 0,
    StoreID: '',
    goodsList: [],
    key: '',
    // 价格选择列表，多列选择
    PriceList: [
      ['', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
      ['', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
      ['', '0', '1', '2', '3', '4', '5', '6', '7', '8', '9'],
      ['元/斤', '元/个', '元/份'],
    ],
    PriceSelected: [0, 0, 0, 0], // 价格选择结果

  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    let key = options.id
    this.setData({
      key: key
    })

    this.DocCount()
    let page = this.data.page
    this.getGoodsList(page)
    this.getStoreInfo()
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function (e) {},

  // 自定义添加商品
  CustomGoods() {
    let key = this.data.key
    let url = '../fixedCustomGoods/fixedCustomGoods'
    wx.navigateTo({
      url: `${url}?id=${key}`,
    })
  },



  getStoreInfo() {
    let openId = app.globalData.openid
    db.collection('FixedStore').where({
        '_openid': openId
      })
      .get()
      .then(res => {
        console.log('查询定点商家id成功', res)
        this.setData({
          StoreID: res.data[0]._id
        })
      })

  },

  /**
   * 查询提供选择商品数据总数
   */
  DocCount() {
    db.collection('goodsList')
      .count({
        success: res => {
          if (res.errMsg == "collection.count:ok") {
            this.setData({
              total: res.total
            })
          }
        },
        fail: err => {
          console.log('查询总条数失败', err)
        }
      })
  },

  // 获取商品列表
  getGoodsList(page) {
    let goodsList = this.data.goodsList
    db.collection('goodsList')
      .skip(page)
      .limit(10)
      .get({
        success: res => {
          if (res.errMsg == "collection.get:ok") {
            let data = res.data
            for (let i = 0; i < data.length; i++) {
              goodsList.push(data[i])
            }
            this.setData({
              goodsList: goodsList
            })
          }
        }
      })
  },


  /**
   * 添加商品，设置商品价格
   */
  PriceChange(e) {
    let PriceList = this.data.PriceList
    let value = e.detail.value
    let one = value[0]
    let two = value[1]
    let three = value[2]
    let unit = value[3]
    if (one == '' && two == '' && three == '') {
      wx.showToast({
        title: '价格不能为空！',
        icon: 'none',
        duration: 1000
      })
      return;
    }
    if (one == 0) {
      one = ''
    } else {
      one = PriceList[0][one]
    }
    if (two == 0) {
      two = ''
    } else {
      two = PriceList[1][two]
    }
    if (three == 0) {
      three = ''
    } else {
      three = PriceList[2][three]
    }
    if (unit == 0) {
      unit = PriceList[3][unit]
    } else {
      unit = PriceList[3][unit]
    }
    let Price = `${one}${two}${three}${unit}`

    this.setData({
      PriceSelected: value,
    })
    this.addGoods(e, Price)
  },


  addGoods(e, Price) {
    let StoreID = this.data.StoreID
    let id = e.currentTarget.dataset.id
    let name = e.currentTarget.dataset.name
    let img = e.currentTarget.dataset.img

    if (this.data.key == 'goods1') {
      db.collection('FixedStore').doc(StoreID).update({
        data: {
          goods1: [{
            goods1_id: id,
            goods1_name: name,
            goods1_price: Price,
            goods1_img: img
          }]
        },
        success: res => {
          if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
            //console.log('添加商品1', res.errMsg)
            //添加成功，返回选择商品页面
            wx.navigateBack({
              delta: 1
            })
          } else {
            wx.showToast({
              title: '添加失败！请稍后再试',
              icon: 'none',
              duration: 1000,
            })
          }
        },
        fail: err => {
          console.log(err)
        }
      })
    }
    if (this.data.key == 'goods2') {
      db.collection('FixedStore').doc(StoreID).update({
        data: {
          goods2: [{
            goods2_id: id,
            goods2_name: name,
            goods2_price: Price,
            goods2_img: img
          }]
        },
        success: res => {
          if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
            //console.log('添加商品2', res.errMsg)
            //添加成功，返回选择商品页面
            wx.navigateBack({
              delta: 1
            })
          } else {
            wx.showToast({
              title: '添加失败！请稍后再试',
              icon: 'none',
              duration: 1000,
            })
          }
        },
        fail: err => {
          console.log(err)
        }
      })
    }
    if (this.data.key == 'goods3') {
      db.collection('FixedStore').doc(StoreID).update({
        data: {
          goods3: [{
            goods3_id: id,
            goods3_name: name,
            goods3_price: Price,
            goods3_img: img
          }]
        },
        success: res => {
          if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
            //console.log('添加商品3', res.errMsg)
            //添加成功，返回选择商品页面
            wx.navigateBack({
              delta: 1
            })
          } else {
            wx.showToast({
              title: '添加失败！请稍后再试',
              icon: 'none',
              duration: 1000,
            })
          }
        },
        fail: err => {
          console.log(err)
        }
      })
    }
    if (this.data.key == 'goods4') {
      db.collection('FixedStore').doc(StoreID).update({
        data: {
          goods4: [{
            goods4_id: id,
            goods4_name: name,
            goods4_price: Price,
            goods4_img: img
          }]
        },
        success: res => {
          if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
            //console.log('添加商品4', res.errMsg)
            //添加成功，返回选择商品页面
            wx.navigateBack({
              delta: 1
            })
          } else {
            wx.showToast({
              title: '添加失败！请稍后再试',
              icon: 'none',
              duration: 1000,
            })
          }
        },
        fail: err => {
          console.log(err)
        }
      })
    }
    if (this.data.key == 'goods5') {
      db.collection('FixedStore').doc(StoreID).update({
        data: {
          goods5: [{
            goods5_id: id,
            goods5_name: name,
            goods5_price: Price,
            goods5_img: img
          }]
        },
        success: res => {
          if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
            //console.log('添加商品5', res.errMsg)
            //添加成功，返回选择商品页面
            wx.navigateBack({
              delta: 1
            })
          } else {
            wx.showToast({
              title: '添加失败！请稍后再试',
              icon: 'none',
              duration: 1000,
            })
          }
        },
        fail: err => {
          console.log(err)
        }
      })
    }
    if (this.data.key == 'goods6') {
      db.collection('FixedStore').doc(StoreID).update({
        data: {
          goods6: [{
            goods6_id: id,
            goods6_name: name,
            goods6_price: Price,
            goods6_img: img
          }]
        },
        success: res => {
          if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
            //console.log('添加商品6', res.errMsg)
            //添加成功，返回选择商品页面
            wx.navigateBack({
              delta: 1
            })
          } else {
            wx.showToast({
              title: '添加失败！请稍后再试',
              icon: 'none',
              duration: 1000,
            })
          }
        },
        fail: err => {
          console.log(err)
        }
      })
    }
  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom: function () {
    let total = this.data.total
    //console.log('触底的条数', total)
    let page = this.data.page
    //console.log('触底page', page)
    let goodsList = this.data.goodsList
    if (goodsList.length < total) {
      page = goodsList.length
      this.getGoodsList(page)
    } else {
      wx.showToast({
        title: '看到底了哟！',
        icon: 'none',
        duration: 1000,
      })
    }
  },
})