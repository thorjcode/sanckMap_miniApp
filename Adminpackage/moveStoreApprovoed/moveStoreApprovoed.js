// Adminpackage/moveStoreApprovoed/moveStoreApprovoed.js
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
    db.collection('UserList').where({
      '_id': id
    }).get({
      success: res => {
        wx.hideLoading()
        console.log('委托详情查询成功', )
        if (res.errMsg == "collection.get:ok" && res.data.length > 0) {
          console.log('走if', )
          let data = res.data
          this.setData({
            showButton: true,
            DetialList: data,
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
          // 跳转删除
          this.Delete()
        }
      }
    })
  },


  // 删除
  Delete() {
    let Id = this.data.Id
    // 删除信息
    wx.showLoading({
      title: '删除中...',
      mask: true
    })
    const _ = db.command
    db.collection('UserList').doc(Id).update({
      data: {
        moveMerchants: false,
        moveApply: false,
        moveAudit: _.remove(),
        moveAuditor: _.remove(),
        bossName: _.remove(),
        bossPhone: _.remove(),
        StoreName: _.remove(),
        Storelocation: _.remove(),
        StoreIntro: _.remove(),
        goods1: _.remove(),
        goods2: _.remove(),
        goods3: _.remove(),
        goods4: _.remove(),
        goods5: _.remove(),
        goods6: _.remove(),
        moveApplyTime: _.remove(),
        moveAuditTime: _.remove(),
      },
      success: res => {
        console.log(res)
        if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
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
        console.log('remove-fail', err)
        wx.showToast({
          title: '删除失败！',
          icon: 'none',
          duration: 1000,
        })
      }
    })
  },
})