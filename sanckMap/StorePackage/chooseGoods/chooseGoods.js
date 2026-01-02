// StorePackage/chooseGoods/chooseGoods.js
const app = getApp()
const db = wx.cloud.database()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    Id:'',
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
    console.log('选择商品的onLoad执行了')
  },


  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    console.log('选择商品的noShow执行了')
    let openId = app.globalData.openid
    db.collection('UserList').where({
        '_openid': openId
      })
      .get()
      .then(res => {
        //console.log('查询成功', res)
        this.setData({
          Id:res.data[0]._id,
          goods1: res.data[0].goods1,
          goods2: res.data[0].goods2,
          goods3: res.data[0].goods3,
          goods4: res.data[0].goods4,
          goods5: res.data[0].goods5,
          goods6: res.data[0].goods6,
        })
      })
  },

  /**
   * 添加商品
   */

  chooseGoods(e) {
    //console.log('点击', e)
    let key = e.currentTarget.dataset.key
    //console.log('点击携带的key', key)
    let url = '../goodsList/goodsList'
    wx.navigateTo({
      url: `${url}?id=${key}`,
    })
  },

  /**
   * 删除
   */
  Delete(e) {
    let key = e.currentTarget.dataset.key
    //console.log('点击了删除', )
    wx.showModal({
      title: '删除提示',
      content: '确定要删除吗？',
      cancelText: '取消',
      confirmText: '确定',
      success: res => {
        if (res.confirm) {
          this.goDelete(key)
        }
      },
      fail: err => {}
    })
  },
  goDelete(key){
    let Id = this.data.Id
    const _ = db.command
    if(key == 'goods1'){
      db.collection('UserList').doc(Id).update({
        data: {
          goods1: _.remove()
        },
        success:res =>{
          console.log(res)
          if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
            wx.showToast({
              title: '删除成功',
              icon: "success",
              duration: 1000,
            })
            this.setData({
              goods1:[]
            })
          }
        },
        fail: err => {
          //console.log('remove-fail', err)
          wx.showToast({
            title: '删除失败！',
            icon: 'none',
            duration: 1000,
          })
        }
      })
    }
    if(key == 'goods2'){
      db.collection('UserList').doc(Id).update({
        data: {
          goods2: _.remove()
        },
        success:res =>{
          console.log(res)
          if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
            wx.showToast({
              title: '删除成功',
              icon: "success",
              duration: 1000,
            })
            this.setData({
              goods2:[]
            })
          }
        },
        fail: err => {
          //console.log('remove-fail', err)
          wx.showToast({
            title: '删除失败！',
            icon: 'none',
            duration: 1000,
          })
        }
      })
    }
    if(key == 'goods3'){
      db.collection('UserList').doc(Id).update({
        data: {
          goods3: _.remove()
        },
        success:res =>{
          console.log(res)
          if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
            wx.showToast({
              title: '删除成功',
              icon: "success",
              duration: 1000,
            })
            this.setData({
              goods3:[]
            })
          }
        },
        fail: err => {
          //console.log('remove-fail', err)
          wx.showToast({
            title: '删除失败！',
            icon: 'none',
            duration: 1000,
          })
        }
      })
    }
    if(key == 'goods4'){
      db.collection('UserList').doc(Id).update({
        data: {
          goods4: _.remove()
        },
        success:res =>{
          console.log(res)
          if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
            wx.showToast({
              title: '删除成功',
              icon: "success",
              duration: 1000,
            })
            this.setData({
              goods4:[]
            })
          }
        },
        fail: err => {
          //console.log('remove-fail', err)
          wx.showToast({
            title: '删除失败！',
            icon: 'none',
            duration: 1000,
          })
        }
      })
    }
    if(key == 'goods5'){
      db.collection('UserList').doc(Id).update({
        data: {
          goods5: _.remove()
        },
        success:res =>{
          console.log(res)
          if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
            wx.showToast({
              title: '删除成功',
              icon: "success",
              duration: 1000,
            })
            this.setData({
              goods5:[]
            })
          }
        },
        fail: err => {
          //console.log('remove-fail', err)
          wx.showToast({
            title: '删除失败！',
            icon: 'none',
            duration: 1000,
          })
        }
      })
    }
    if(key == 'goods6'){
      db.collection('UserList').doc(Id).update({
        data: {
          goods6: _.remove()
        },
        success:res =>{
          console.log(res)
          if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
            wx.showToast({
              title: '删除成功',
              icon: "success",
              duration: 1000,
            })
            this.setData({
              goods6:[]
            })
          }
        },
        fail: err => {
          //console.log('remove-fail', err)
          wx.showToast({
            title: '删除失败！',
            icon: 'none',
            duration: 1000,
          })
        }
      })
    }
  },
})