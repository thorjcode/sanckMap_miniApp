// Adminpackage/fixedStoreApprovoed/fixedStoreApprovoed.js
const db = wx.cloud.database()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    Id: '',
    showButton: false,
    preview: false,
    DetialList: '',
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
  onLoad: function (e) {
    let id = e.id
    this.setData({
      Id: id
    })
    this.getPublishDetail(id)
  },

  // 查询详细信息
  getPublishDetail(id) {
    wx.showLoading({
      title: '查询中...',
      mask: true
    })
    db.collection('FixedStore').where({
      '_id': id
    }).get({
      success: res => {
        wx.hideLoading()
        console.log('定点商家查询成功', )
        if (res.errMsg == "collection.get:ok" && res.data.length > 0) {
          console.log('走if', )
          let data = res.data
          this.setData({
            showButton: true,
            DetialList: data,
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
      fail: res => {
        wx.hideLoading()
        console.log('获取失败', res)
      }
    })
  },

  // 打电话
  CallPhone(e) {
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
      fail: err => {
        console.log(err)
      }
    })

  },


  // 删除确认提示
  deleteshowModal() {
    // 进行确认提示
    wx.showModal({
      title: '删除提示',
      content: '删除后,不能恢复,是否确定继续删除?',
      confirmText: '确定',
      confirmColor: '#ff0080',
      cancelText: '取消',
      mask: true,
      success: res => {
        if (res.confirm) {
          // 跳转删除图片
          this.DeleteImg()
        }
      }
    })
  },


  // 删除关联图片
  DeleteImg() {
    let bannerImg = this.data.bannerImg
    wx.cloud.deleteFile({
      fileList: bannerImg,
      success: res => {
        // 图片删除成功
        if (res.errMsg == "cloud.deleteFile:ok") {
          console.log('删除关联图片成功', )
          // 跳转删除
          this.Delete()
        }
      },
      fail: err => {
        console.log('图片删除失败！', err)
        wx.showToast({
          title: '图片删除失败！',
          mask: true,
          icon: 'none'
        })
      }
    })
  },


  // 删除
  Delete() {
    // 删除信息
    wx.showLoading({
      title: '删除中...',
      mask: true
    })
    let Id = this.data.Id

    db.collection('FixedStore').doc(Id).remove({
      success: res => {
        console.log('删除成功', res)
        if (res.errMsg == "document.remove:ok" && res.stats.removed > 0) {
          wx.showToast({
            title: '删除成功',
            icon: "success",
            duration: 1000,
          })
          wx.navigateBack({
            delta: 1,
          })
        }
      },
      fail: err => {
        console.log('删除失败！', err)
        wx.showToast({
          title: '删除失败！',
          icon: 'none',
          duration: 1000,
        })
      }
    })
  },
})