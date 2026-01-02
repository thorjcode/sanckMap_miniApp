// StorePackage/registerMove/registerMove.js
var app = getApp();
const db = wx.cloud.database();
const {
  formatTime
} = require("../../utils/util.js")

Page({

  /**
   * 页面的初始数据
   */
  data: {
    SelfId: '', //商家自己id
    apply: false, //是否已提交申请
    StoreInfo: [],
    bossName: '',
    bossPhone: '',
    StoreName: '',
    Storelocation: '',
    StoreIntro: '',

    // 渲染输入框
    InputList: [{
        'id': 'bossName',
        'title': '姓名:',
        'placeholder': '填写姓名',
        'type': 'text',
        'maxlength': 10
      },
      {
        'id': 'bossPhone',
        'title': '电话:',
        'placeholder': '填写电话',
        'type': 'number',
        'maxlength': 11
      },
      {
        'id': 'StoreName',
        'title': '商店名字:',
        'placeholder': '填写商店名',
        'type': 'text',
        'maxlength': 20
      },
      {
        'id': 'Storelocation',
        'title': '商店地址:',
        'placeholder': '填写商店地址',
        'type': 'textarea',
        'maxlength': 40
      },
      {
        'id': 'StoreIntro',
        'title': '商店简介:',
        'placeholder': '填写商店简介',
        'type': 'textarea',
        'maxlength': 100
      },
    ],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (e) {
    let openId = app.globalData.openid
    db.collection('UserList').where({
        '_openid': openId,
      })
      .get({
        success: res => {
          console.log('查询用户信息成功', res, res.errMsg)
          this.setData({
            SelfId: res.data[0]._id,
          })
          if (res.errMsg == "collection.get:ok" && res.data[0].moveApply == true) {
            console.log('已提交申请', res.data[0].bossName, )
            this.setData({
              SelfId: res.data[0]._id,
              bossName: res.data[0].bossName,
              bossPhone: res.data[0].bossPhone,
              StoreName: res.data[0].StoreName,
              Storelocation: res.data[0].Storelocation,
              StoreIntro: res.data[0].StoreIntro,
              moveApplyTime: res.data[0].moveApplyTime,
              apply: true, //已提交审核
            })
          }
        },
        fail: err => {
          console.log('查询已提交申请的商家失败', err)
        }
      })
  },



  /**
   * 获取输入框数据
   */
  InputData(e) {
    let key = e.currentTarget.dataset.key
    let value = e.detail.value
    if (key == 'bossName') {
      this.setData({
        bossName: value
      })
    }
    if (key == 'bossPhone') {
      this.setData({
        bossPhone: value
      })
    }
    if (key == 'StoreName') {
      this.setData({
        StoreName: value
      })
    }
    if (key == 'Storelocation') {
      this.setData({
        Storelocation: value
      })
    }
    if (key == 'StoreIntro') {
      this.setData({
        StoreIntro: value
      })
    }
  },


  /**
   * 确认提交按钮
   */
  Submit(e) {
    let bossName = this.data.bossName
    let bossPhone = this.data.bossPhone
    let StoreName = this.data.StoreName
    let Storelocation = this.data.Storelocation
    let StoreIntro = this.data.StoreIntro
    var myreg = /^(((13[0-9]{1})|(15[0-9]{1})|(17[0-9]{1})|(18[0-9]{1})|(19[0-9]{1}))+\d{8})$/;
    if (bossName == "") {
      wx.showToast({
        title: '请输入姓名！',
        duration: 1000,
        icon: "none"
      })
    } else if (bossPhone == "") {
      wx.showToast({
        title: '请输入电话！',
        duration: 1000,
        icon: "none"
      })
    } else if (bossPhone.length != 11) {
      wx.showToast({
        title: '请输入11位电话号！',
        duration: 1000,
        icon: "none"
      })
    } else if (!myreg.test(bossPhone)) {
      wx.showToast({
        title: '请输入有效电话号！',
        duration: 1000,
        icon: "none"
      })
    } else if (StoreName == "") {
      wx.showToast({
        title: '请填写商店名字！',
        duration: 1000,
        icon: "none"
      })
    } else if (Storelocation == "") {
      wx.showToast({
        title: '请填写商店地址！',
        duration: 1000,
        icon: "none"
      })
    } else if (StoreIntro == "") {
      wx.showToast({
        title: '请填写商店简介！',
        duration: 1000,
        icon: "none"
      })
    } else {
      // 跳转获取位置信息
      this.SubmitData(bossName, bossPhone, StoreName, Storelocation, StoreIntro)
    }
  },

  SubmitData(bossName, bossPhone, StoreName, Storelocation, StoreIntro) {
    let Self = this.data.SelfId
    db.collection('UserList').doc(Self).update({
      data: {
        moveAudit: false, //审核状态
        moveApply: true, //申请状态
        bossName: bossName,
        bossPhone: bossPhone,
        StoreName: StoreName,
        Storelocation: Storelocation,
        StoreIntro: StoreIntro,
        moveApplyTime: formatTime(new Date())
      },
      success: res => {
        console.log('提交申请成功', res.errMsg, res.stats.updated)
        if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
          wx.showToast({
            title: '提交成功,请耐心等待审核',
            icon: "success",
            duration: 2000,
          })
          // 提交成功，显示等待审核页面
          this.setData({
            apply: true,
            bossName,
            bossPhone,
            StoreName,
            Storelocation,
            StoreIntro,
            moveApplyTime: formatTime(new Date())
          })

        } else {
          wx.showToast({
            title: '提交失败！请稍后再试',
            icon: 'none',
            duration: 1000,
          })
        }
      },
      fail: err => {
        console.log('提交申请失败', err)
        wx.showToast({
          title: '提交失败！请稍后再试',
          icon: 'none',
          duration: 1000,
        })
      }
    })
  },
})