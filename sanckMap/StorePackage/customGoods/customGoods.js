// StorePackage/customGoods/customGoods.js
const app = getApp()
const db = wx.cloud.database()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    storeID: '',
    key: '',
    inputGoods: '',
    inputGoodsPrice: '',
    goodsImg: '',
    isChooseImg: true,
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    console.log('自定义商品的onLoad执行了')
    let key = options.id
    this.setData({
      key: key
    })
    let openId = app.globalData.openid
    db.collection('UserList').where({
        '_openid': openId
      })
      .get({
        success: res => {
          if (res.errMsg == "collection.get:ok") {
            this.setData({
              storeID: res.data[0]._id
            })
          }
        }
      })
  },


  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    console.log('自定义商品的onShow执行了')

  },

  /**
   * 获取输入框数据
   */
  inputData(e) {
    let id = e.currentTarget.dataset.id
    let value = e.detail.value
    if (id == 'goods') {
      this.setData({
        inputGoods: value
      })
    }
    if (id == 'goodsPrice') {
      this.setData({
        inputGoodsPrice: value
      })
    }
  },
  /**
   * 选择图片
   */
  chooseImg() {
    wx.chooseImage({
      count: 1, //张数
      sizeType: ['compressed'], //压缩图
      sourceType: ['album'], //从相册选择
      success: res => { //chooseImage-success方法，返回类型是数组
        this.setData({
          goodsImg: res.tempFilePaths,
          isChooseImg: false
        })
      },
      fail: err => {
        console.log('获取图片失败', err)
        wx.showToast({
          title: '网络错误！获取图片失败',
          icon: 'none',
          duration: 1000
        })
      }
    });
  },

  /**
   * 大图预览
   */
  previewImg(e) {
    wx.previewImage({ //大图预览,需要的类型是数组
      urls: this.data.goodsImg,
      current: e.currentTarget.dataset.url
    });
  },

  /**
   * 删除照片
   */
  deleteImg(e) {
    wx.showModal({
      title: '温馨提示',
      content: '确定删除这张图片吗？',
      cancelText: '取消',
      confirmText: '确定',
      success: res => {
        if (res.confirm) {
          this.setData({
            isChooseImg: true,
            goodsImg: ''
          })
        }
      },
      fail: err => {}
    })
  },

  /**
   * 确认提交按钮
   */
  confirmSubmit(e) {
    let goodsImg = this.data.goodsImg
    let goods = this.data.inputGoods
    let price = this.data.inputGoodsPrice

    if (goods == "") {
      wx.showToast({
        title: '请填写商品名！',
        duration: 1000,
        icon: "none"
      })
    } else if (price == "") {
      wx.showToast({
        title: '请上填写商品价格！',
        duration: 1000,
        icon: "none"
      })
    } else if (goodsImg.length == 0) {
      wx.showToast({
        title: '请上传图片！',
        duration: 1000,
        icon: "none"
      })
    } else {
      // 跳转添加新商品
      this.addGoods(goods, price, goodsImg)
    }
  },


  /**
   * 添加商品
   */
  addGoods(goods, price, goodsImg) {
    let imgFileID = [] //把图片以数组保存
    wx.showLoading({
      title: '添加中...',
    })
    for (let i = 0; i < goodsImg.length; i++) {
      let fileName = this.data.goodsImg[i]; //this.data.staffImg是数组类型，fileName转换字符串
      //console.log('fileName类型', fileName, typeof fileName)
      let cloudPath = "customGoodsImg/" + Date.now() + '.jpg'; // StaffImg/后面的内容为图片名称
      wx.cloud.uploadFile({
          cloudPath,
          filePath: fileName, // 文件路径（临时的），uploadFile的filePath类型要是字符串，才可以上传
        })
        .then(res => {
          wx.hideLoading()
          console.log('上传自定义商品图片成功', res)
          //console.log('uploadFile-then的fileID', res.fileID, 'fileID的类型', typeof res.fileID)
          imgFileID.push(res.fileID) //返回的res.fileID是字符串类型，把上传成功后返回的res.fileID压入（push）imgFileID数组中，这样写入数据库就是数组了
          //console.log('imgFileID', imgFileID, 'imgFileID类型', typeof imgFileID)

          let StoreID = this.data.storeID
          if (this.data.key == 'goods1') {
            db.collection('UserList').doc(StoreID).update({
              data: {
                goods1: [{
                  goods1_name: goods,
                  goods1_price: price,
                  goods1_img: imgFileID
                }]
              },
              success: res => {
                if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
                  console.log('自定义添加商品1成功', res.errMsg)
                  //添加成功，返回选择商品页面
                  wx.navigateBack({
                    delta: 2,
                  })
                }
              },
              fail: err => {
                console.log(err)
                wx.cloud.deleteFile({
                  fileList: imgFileID, //deleteFile的fileList是数组才能删除
                  success: res => {
                    if (res.errMsg == "cloud.deleteFile:ok") {
                      wx.showToast({
                        title: '添加失败！',
                        icon: 'none',
                        duration: 1000,
                      })
                    }
                  },
                  fail: err => {
                    wx.showToast({
                      title: '添加失败！',
                      icon: 'none',
                      duration: 1000,
                    })
                  }
                })
              }
            })
          }

          if (this.data.key == 'goods2') {
            db.collection('UserList').doc(StoreID).update({
              data: {
                goods2: [{
                  goods2_name: goods,
                  goods2_price: price,
                  goods2_img: imgFileID
                }]
              },
              success: res => {
                if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
                  console.log('自定义添加商品2成功', res.errMsg)
                  //添加成功，返回选择商品页面
                  wx.navigateBack({
                    delta: 2,
                  })
                }
              },
              fail: err => {
                console.log(err)
                wx.cloud.deleteFile({
                  fileList: imgFileID, //deleteFile的fileList是数组才能删除
                  success: res => {
                    if (res.errMsg == "cloud.deleteFile:ok") {
                      wx.showToast({
                        title: '添加失败！',
                        icon: 'none',
                        duration: 1000,
                      })
                    }
                  },
                  fail: err => {
                    wx.showToast({
                      title: '添加失败！',
                      icon: 'none',
                      duration: 1000,
                    })
                  }
                })
              }
            })
          }

          if (this.data.key == 'goods3') {
            db.collection('UserList').doc(StoreID).update({
              data: {
                goods3: [{
                  goods3_name: goods,
                  goods3_price: price,
                  goods3_img: imgFileID
                }]
              },
              success: res => {
                if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
                  console.log('添加商品3成功', res.errMsg)
                  //添加成功，返回选择商品页面
                  wx.navigateBack({
                    delta: 2,
                  })
                }
              },
              fail: err => {
                console.log(err)
                wx.cloud.deleteFile({
                  fileList: imgFileID, //deleteFile的fileList是数组才能删除
                  success: res => {
                    if (res.errMsg == "cloud.deleteFile:ok") {
                      wx.showToast({
                        title: '添加失败！',
                        icon: 'none',
                        duration: 1000,
                      })
                    }
                  },
                  fail: err => {
                    wx.showToast({
                      title: '添加失败！',
                      icon: 'none',
                      duration: 1000,
                    })
                  }
                })
              }
            })
          }

          if (this.data.key == 'goods4') {
            db.collection('UserList').doc(StoreID).update({
              data: {
                goods4: [{
                  goods4_name: goods,
                  goods4_price: price,
                  goods4_img: imgFileID
                }]
              },
              success: res => {
                if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
                  console.log('添加商品4成功', res.errMsg)
                  //添加成功，返回选择商品页面
                  wx.navigateBack({
                    delta: 2,
                  })
                }
              },
              fail: err => {
                console.log(err)
                wx.cloud.deleteFile({
                  fileList: imgFileID, //deleteFile的fileList是数组才能删除
                  success: res => {
                    if (res.errMsg == "cloud.deleteFile:ok") {
                      wx.showToast({
                        title: '添加失败！',
                        icon: 'none',
                        duration: 1000,
                      })
                    }
                  },
                  fail: err => {
                    wx.showToast({
                      title: '添加失败！',
                      icon: 'none',
                      duration: 1000,
                    })
                  }
                })
              }
            })
          }

          if (this.data.key == 'goods5') {
            db.collection('UserList').doc(StoreID).update({
              data: {
                goods5: [{
                  goods5_name: goods,
                  goods5_price: price,
                  goods5_img: imgFileID
                }]
              },
              success: res => {
                if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
                  console.log('添加商品5成功', res.errMsg)
                  //添加成功，返回选择商品页面
                  wx.navigateBack({
                    delta: 2,
                  })
                }
              },
              fail: err => {
                console.log(err)
                wx.cloud.deleteFile({
                  fileList: imgFileID, //deleteFile的fileList是数组才能删除
                  success: res => {
                    if (res.errMsg == "cloud.deleteFile:ok") {
                      wx.showToast({
                        title: '添加失败！',
                        icon: 'none',
                        duration: 1000,
                      })
                    }
                  },
                  fail: err => {
                    wx.showToast({
                      title: '添加失败！',
                      icon: 'none',
                      duration: 1000,
                    })
                  }
                })
              }
            })
          }

          if (this.data.key == 'goods6') {
            db.collection('UserList').doc(StoreID).update({
              data: {
                goods6: [{
                  goods6_name: goods,
                  goods6_price: price,
                  goods6_img: imgFileID
                }]
              },
              success: res => {
                if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
                  console.log('添加商品6成功', res.errMsg)
                  //添加成功，返回选择商品页面
                  wx.navigateBack({
                    delta: 2,
                  })
                }
              },
              fail: err => {
                console.log(err)
                wx.cloud.deleteFile({
                  fileList: imgFileID, //deleteFile的fileList是数组才能删除
                  success: res => {
                    if (res.errMsg == "cloud.deleteFile:ok") {
                      wx.showToast({
                        title: '添加失败！',
                        icon: 'none',
                        duration: 1000,
                      })
                    }
                  },
                  fail: err => {
                    wx.showToast({
                      title: '添加失败！',
                      icon: 'none',
                      duration: 1000,
                    })
                  }
                })
              }
            })
          }
        })
        .catch(err => {
          // uploadFile上传图片失败
          wx.hideLoading()
          console.log('uploadFile-catch', err)
          wx.showToast({
            title: '添加失败！',
            icon: 'none',
            duration: 1000,
          })
        })
    }
  },
})