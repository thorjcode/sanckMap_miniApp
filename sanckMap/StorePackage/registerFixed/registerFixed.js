// StorePackage/registerFixed/registerFixed.js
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
    StoreIntro: '',
    storeLongitude: '',
    storeLatitude:'',
    storeAddress: {},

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
    db.collection('FixedStore').where({
        '_openid': openId,
      })
      .get({
        success: res => {
          console.log('查询用户信息成功', res, res.errMsg)
          if (res.errMsg == "collection.get:ok" && res.data[0].fixedAudit == false) {
            console.log('已提交申请', res.data[0].bossName, )
            this.setData({
              bossName: res.data[0].bossName,
              bossPhone: res.data[0].bossPhone,
              StoreName: res.data[0].StoreName,
              AddressName:res.data[0].AddressName,
              StoreIntro: res.data[0].StoreIntro,
              fixedApplyTime: res.data[0].fixedApplyTime,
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
    if (key == 'StoreIntro') {
      this.setData({
        StoreIntro: value
      })
    }
  },

  // 选择地址
  chooseLocation() {
    console.log('点击了选择位置', )
    wx.getLocation({
      type: 'gcj02',
      success: res => {
        const longitude = Number(res.longitude) // 经度
        const latitude = Number(res.latitude) // 纬度 
        console.log('获取经纬度', longitude, latitude)
        wx.chooseLocation({
          latitude,
          longitude,
          success: res => {
            console.log('选择的位置里的', res.latitude, res.longitude)
            this.setData({
              storeAddress: res,
              storeLatitude: res.latitude,
              storeLongitude: res.longitude
            })
          }
        })
      },
      fail: res => {
        console.log('授权位置信息失败：', res)
        wx.showModal({
          title: "申请授权位置信息",
          content: "需要手动打开获取位置信息！如果还是不能使用定位功能，请关闭5G模式，再重试！",
          confirmText: "去设置",
          success: res => {
            if (res.confirm) {
              wx.openSetting()
            }
          }
        })
      }
    })
  },

  /**
   * 确认提交按钮
   */
  Submit(e) {
    let bossName = this.data.bossName
    let bossPhone = this.data.bossPhone
    let StoreName = this.data.StoreName
    let StoreIntro = this.data.StoreIntro
    let latitude = Number(this.data.storeLatitude)
    let longitude = Number(this.data.storeLongitude)
    console.log('确认提交按钮里的位置信息：', latitude, longitude, typeof latitude, typeof longitude)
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
    }
    else if (StoreIntro == "") {
      wx.showToast({
        title: '请填写商店简介！',
        duration: 1000,
        icon: "none"
      })
    } else if (latitude == "" && longitude == "") {
      wx.showToast({
        title: '请选择商店地址！',
        duration: 1000,
        icon: "none"
      })
    } else {
      this.SubmitData(bossName, bossPhone, StoreName, StoreIntro, latitude, longitude)
    }
  },

  // 上传数据
  SubmitData(bossName, bossPhone, StoreName, StoreIntro, latitude, longitude) {
    let openId = app.globalData.openid
    let userInfo = wx.getStorageSync('UserInfo')
    let nickName = userInfo.nickName
    db.collection('FixedStore')
      .add({
        data: {
          fixedAudit: false, //审核状态
          fixedMerchants:false,
          _openid: openId,
          nickName:nickName,
          bossName: bossName,
          bossPhone: bossPhone,
          StoreName: StoreName,
          StoreIntro:StoreIntro,
          bannerImg:[],
          AddressName: this.data.storeAddress.name,
          Address: this.data.storeAddress.address,
          longitude: longitude,
          latitude: latitude,
          location: db.Geo.Point(longitude, latitude),
          fixedApplyTime: formatTime(new Date())
        },
        success: res => {
          console.log('提交申请成功', res.errMsg)
          if (res.errMsg == "collection.add:ok") {
            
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
              StoreIntro,
              AddressName: this.data.storeAddress.name,
              fixedApplyTime: formatTime(new Date())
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