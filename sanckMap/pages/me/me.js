// pages/me/me.js
var app = getApp();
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
    userInfo: null,
    ClickAccount: 0, // 点击次数记录
    Lv: '1',
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    console.log('个人中心的onLoad执行了')
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    console.log('个人中心的onShow执行了')
    app.isLogin() // 全局变量
    this.setData({
      UserLogin: app.globalData.UserLogin,
      userInfo: app.globalData.userInfo
    })
  },



  // 秘密入口
  stagedoor() {
    let ClickAccount = this.data.ClickAccount
    ClickAccount = ClickAccount + 1
    if (ClickAccount < 5) {
      //console.log('点击次数', ClickAccount)
      this.setData({
        ClickAccount: ClickAccount
      })
    } else {
      //console.log('点击次数', ClickAccount)
      this.setData({
        ClickAccount: 0, // 恢复点击次数记录
      })
      this.IsAdmin() // 检查访问者身份
    }
  },

  // 检查是否为管理员
  IsAdmin() {
    let openId = app.globalData.openid
    wx.showLoading({
      title: '正在检验...',
      mask: true
    })
    db.collection('UserList').where({
        '_openid': openId, //根据全局的openid去检查该用户是否未管理员
        'admin': true,
      }).count()
      .then(res => {
        wx.hideLoading()
        if (res.total > 0) {
          // 管理员跳转到管理员页面
          wx.navigateTo({
            url: '../../Adminpackage/adminHome/adminHome'
          })
        } else {
          wx.showToast({
            title: '你还不是管理员！',
            icon: 'none',
            mask:true,
            duration: 1000
          })
        }

      })
      .catch(err => {
        wx.hideLoading()
        wx.showToast({
          title: '网络错误！请稍后重试',
          icon: 'none',
          mask:true,
          duration: 1000,
        })
      })
  },



  //获取用户信息
  getUserProfile() {
    wx.getUserProfile({
      desc: '用于完善会员资料', //声明获取用户信息的用途
      success: (res) => {
        console.log('点击获取用户信息成功', res, res.userInfo)
        wx.showLoading({
          title: '登录中...',
        })
        let openId = app.globalData.openid
        let userInfo = res.userInfo
        db.collection('UserList').where({
          '_openid': openId
        }).get({
          success: res => {
            wx.hideLoading()
            console.log('根据全局openid查询用户表成功', res.data.length, res)
            if (res.errMsg == "collection.get:ok" && res.data.length == 0) { //length等于0，证明没有该用户，走写入数据库
              console.log('数据库里没有该用户，走if')
                wx.getLocation({
                  type: 'gcj02',
                  success: res => {
                    const longitude = Number(res.longitude) // 经度
                    const latitude = Number(res.latitude) // 纬度 
                    console.log('获取经纬度', longitude, latitude)
                    db.collection('UserList') // 把用户信息写入数据库的用户表
                    .add({
                      data: {
                        avatarUrl: userInfo.avatarUrl,
                        nickName: userInfo.nickName,
                        Lv: Number(1),
                        level: Number(0),
                        vip: false,
                        admin: false,
                        moveMerchants: false,
                        moveApply: false,
                        longitude: longitude,
                        latitude: latitude,
                        location: db.Geo.Point(longitude, latitude),
                        registerTime: formatTime(new Date())
                      },
                      success: res => {
                        wx.hideLoading()
                        console.log('写入成功', res.errMsg, res)
                        if (res.errMsg == "collection.add:ok") {
                          wx.setStorageSync('UserInfo', userInfo) //保存用户信息保存到本地缓存
                          this.setData({
                            userInfo: userInfo,
                            UserLogin: true,
                            Lv: "1"
                          })
                          wx.showToast({
                            title: '恭喜,登录成功',
                            icon: "success",
                            mask:true,
                            duration: 1000,
                          })
                        }
                      },
                      fail: err => {
                        wx.hideLoading()
                        console.log('用户信息写入失败', err)
                        // 提示网络错误
                        wx.showToast({
                          title: '登录失败，请检查网络后重试！',
                          icon: 'none',
                          mask:true,
                          duration: 1000,
                        })
                      }
                    })
                  },
                  fail: res => {
                    //console.log('授权位置信息失败：', res)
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
            } else {
              wx.hideLoading()
              console.log('走else,数据库里已存有用户信息,直接登录，不用写入数据库')
              wx.setStorageSync('UserInfo', userInfo) //保存用户信息保存到本地缓存
              this.setData({
                userInfo: userInfo,
                UserLogin: true,
                Lv: res.data[0].Lv,
              })
              //更新全局状态
              app.globalData({
                userInfo: userInfo,
                UserLogin: true,
              })
            }
          },
          fail: err => {
            wx.hideLoading()
            console.log('根据全局openid查询用户表失败', err)
            // 提示网络错误
            wx.showToast({
              title: '网络错误！请稍后再试',
              icon: 'none',
              mask:true,
              duration: 700,
            })
          }
        })
      },
      fail: err => {
        wx.hideLoading()
        console.log('用户信息获取失败', err)
        wx.showToast({
          title: '网络错误！请稍后再试',
          icon:'none',
          mask:true,
          duration:700
        })
      }
    })
  },
  
  /**
   * 跳转到我的收藏
   */
  MyCollection(e) {
    let UserLogin = this.data.UserLogin
    if (UserLogin) {
      wx.navigateTo({
        url: '../mycollection/mycollection',
      })
    } else {
      // 提示登录
      wx.showToast({
        title: '请先登录！',
        icon: 'none',
        mask:true,
        duration: 1000,
      })
    }

  },

  /**
   * 跳转到成为商家
   */
  RegisterStore(e) {
    let UserLogin = this.data.UserLogin
    if (UserLogin) {
      wx.navigateTo({
        url: '../../StorePackage/registerHome/registerHome',
      })
    } else {
      // 提示登录
      wx.showToast({
        title: '请先登录！',
        icon: 'none',
        mask:true,
        duration: 1000,
      })
    }
  },

  // 关于我们
  about() {
    wx.navigateTo({
      url: '../about/about',
    })
  },


  // 清除数据退出
  exit() {
    let UserLogin = this.data.UserLogin
    if (UserLogin) {
      wx.showToast({
        title: '退出成功',
        icon: 'success',
        mask:true,
        duration: 1000,
      })
      this.setData({
        UserLogin: false,
      })
      wx.removeStorageSync('UserInfo')
    } else {
      // 提示登录
      wx.showToast({
        title: '你还未登录，请先登录！',
        icon: 'none',
        mask:true,
        duration: 1000,
      })
    }
  },
})