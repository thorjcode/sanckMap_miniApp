// StorePackage/fixedChooseGoods/fixedChooseGoods.js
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
    //console.log('onLoad执行了')
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady: function () {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    //console.log('noShow执行了')
    let openId = app.globalData.openid
    db.collection('FixedStore').where({
        '_openid': openId
      })
      .get()
      .then(res => {
        console.log('查询定点商店成功', res)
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
    let url = '../fixedGoodsList/fixedGoodsList'
    wx.navigateTo({
      url: `${url}?id=${key}`,
    })
  },

  /**
   * 删除
   */
  Delete(e) {
    let goodsImg = []
    let key = e.currentTarget.dataset.key
    goodsImg.push(e.currentTarget.dataset.img)
    console.log('点击了删除', goodsImg,typeof goodsImg)
    wx.showModal({
      title: '删除提示',
      content: '确定要删除吗？',
      cancelText: '取消',
      confirmText: '确定',
      success: res => {
        if (res.confirm) {
          this.goDelete(key,goodsImg)
        }
      },
      fail: err => {}
    })
  },
  goDelete(key,goodsImg){
    let Id = this.data.Id
    const _ = db.command
    if(key == 'goods1'){
      wx.cloud.deleteFile({
        fileList: goodsImg, //deleteFile的fileList是数组才能删除
        success: res => {
          console.log('删除商品1',res.errMsg,res)
          if (res.errMsg == "cloud.deleteFile:ok") {
            db.collection('FixedStore').doc(Id).update({
              data: {
                goods1: _.remove()
              },
              success:res =>{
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
        },
        fail: err => {
          wx.showToast({
            title: '删除失败！',
            icon: 'none',
            duration: 1000,
          })
        }
      })
    }

    if(key == 'goods2'){
      wx.cloud.deleteFile({
        fileList: goodsImg, //deleteFile的fileList是数组才能删除
        success: res => {
          if (res.errMsg == "cloud.deleteFile:ok") {
            db.collection('FixedStore').doc(Id).update({
              data: {
                goods2: _.remove()
              },
              success:res =>{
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
        },
        fail: err => {
          wx.showToast({
            title: '删除失败！',
            icon: 'none',
            duration: 1000,
          })
        }
      })
    }
    if(key == 'goods3'){

      wx.cloud.deleteFile({
        fileList: goodsImg, //deleteFile的fileList是数组才能删除
        success: res => {
          if (res.errMsg == "cloud.deleteFile:ok") {
            db.collection('FixedStore').doc(Id).update({
              data: {
                goods3: _.remove()
              },
              success:res =>{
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
        },
        fail: err => {
          wx.showToast({
            title: '删除失败！',
            icon: 'none',
            duration: 1000,
          })
        }
      })
    }

    if(key == 'goods4'){

      wx.cloud.deleteFile({
        fileList: goodsImg, //deleteFile的fileList是数组才能删除
        success: res => {
          if (res.errMsg == "cloud.deleteFile:ok") {
            db.collection('FixedStore').doc(Id).update({
              data: {
                goods4: _.remove()
              },
              success:res =>{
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
        },
        fail: err => {
          wx.showToast({
            title: '删除失败！',
            icon: 'none',
            duration: 1000,
          })
        }
      })
    }


    if(key == 'goods5'){

      wx.cloud.deleteFile({
        fileList: goodsImg, //deleteFile的fileList是数组才能删除
        success: res => {
          if (res.errMsg == "cloud.deleteFile:ok") {
            db.collection('FixedStore').doc(Id).update({
              data: {
                goods5: _.remove()
              },
              success:res =>{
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
        },
        fail: err => {
          wx.showToast({
            title: '删除失败！',
            icon: 'none',
            duration: 1000,
          })
        }
      })
    }


    if(key == 'goods6'){
      wx.cloud.deleteFile({
        fileList: goodsImg, //deleteFile的fileList是数组才能删除
        success: res => {
          if (res.errMsg == "cloud.deleteFile:ok") {
            db.collection('FixedStore').doc(Id).update({
              data: {
                goods6: _.remove()
              },
              success:res =>{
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
        fail: err => {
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