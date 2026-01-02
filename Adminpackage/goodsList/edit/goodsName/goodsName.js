// Adminpackage/goodsList/edit/goodsName/goodsName.js
const db = wx.cloud.database()
const {
  formatTime
} = require("../../../../utils/util.js");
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
    let id = options.id
    //console.log('从edit传过来的id',id)
    this.queryInfo(id) // 根据传过来的id查询详细信息
    this.setData({
      id: id
    })
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {

  },

  /**
   * 查询信息
   */
  queryInfo(id) {
    wx.showLoading({
      title: '加载中...'
    })
    db.collection('goodsList').where({
      _id: id
    }).get({
      success: res => {
        //console.log('name查询到的数据',res.data)
        wx.hideLoading()
        if (res.errMsg == "collection.get:ok" && res.data.length > 0) {
            let data = res.data[0]
            this.setData({
              id: data._id,
              goods: data.goods,
            })
        }
      },
      fail: err => {
        wx.hideLoading()
        wx.showToast({
          title: '网络错误!加载失败',
          duration: 1000,
          icon: 'none'
        })
      }
    })
  },

    /**
   * 获取输入框数据
   */
  inputData(e) {
    let key = e.currentTarget.dataset.key
    let value = e.detail.value
    if (key == 'goods') {
      this.setData({
        goods: value
      })
    }
  },

  /**
   * 确认提交按钮
   */
  confirmSubmit(e) {
    let goods = this.data.goods
    var BeforeName = wx.getStorageSync('BeforeName')
    if (goods.length == 0) {
      wx.showToast({
        title: '请填写商品名字！',
        duration: 1000,
        icon: "none"
      })
    } else if (goods == BeforeName) {
      wx.showToast({
        title: '好像什么也没动哦！',
        icon: 'none',
        duration: 1000,
      })
    } else {
      let id = e.currentTarget.dataset.id
      this.editName(id,goods)
    }
  },

    /**
   * 修改名字
   */
  editName(id, goods) {
    //console.log('走修改名字')
    //console.log('id',id)
    //console.log('名字',goods)
    db.collection('goodsList').doc(id).update({
      data: {
        goods: goods,
        updateTime: formatTime(new Date())
      },
      success: res => {
        //console.log('走修改名字update-success', res.errMsg)
        if (res.errMsg == "document.update:ok") {
          //console.log('走修改名字update-if', )
          wx.showToast({
            title: '修改名字成功！',
            icon: 'success',
            duration: 1000,
          })
          //清除缓存
          wx.removeStorageSync('BeforeName')
          wx.removeStorageSync('BeforeImgFileId')
          //修改成功，返回员工列表页面
          wx.navigateBack({
              delta: 2
            })
        }
      },
      fail: err => {
        //console.log('走修改名字update-fail', err)
        //清除缓存
        wx.removeStorageSync('BeforeName')
        wx.removeStorageSync('BeforeImgFileId')
        wx.showToast({
          title: '修改失败',
          icon: 'none',
          duration: 1000,
        })
      }
    })
  },

  /**
   * 取消按钮
   */
  close() {
    wx.navigateBack({
      delta: 1
    })
  },
})