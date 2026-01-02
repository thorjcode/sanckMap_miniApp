// Adminpackage/goodsList/goodstList.js
const app = getApp();
const db = wx.cloud.database();
const {
  formatTime
} = require("../../utils/util.js");
Page({

  /**
   * 页面的初始数据
   */
  data: {
    showlist: false,
    showInput: false,
    nothing: false,
    isChooseImg: true, // 默认显示选择图片按钮
    total: 0, // 默认数据总数
    page: 0, // 默认查询第一页
    inputTitle: '',
    confirmTxt: '',
    id: '',
    inputGoods: '',
    goodsImg: '',
    goodsList: [],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    //console.log('onLoad执行了')

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    //console.log('onShow执行了')
    //初始化
    this.setData({
      goodsList: [],
      total: 0, // 默认数据总数
      page: 0, // 默认查询第一页
    })

    let page = this.data.page
    this.DocCount()
    this.getGoodsList(page)
  },

  /**
   * 查询数据总数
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

  /**
   * 商品列表
   */
  getGoodsList(page) {
    wx.showLoading({
      title: '刷新中...',
      mask: true
    })
    let goodsList = this.data.goodsList
    db.collection('goodsList')
      .skip(page)
      .limit(10)
      .get({
        success: res => {
          wx.hideLoading()
          if (res.errMsg == "collection.get:ok") {
            let data = res.data
            if (data.length > 0) {
              for (let i = 0; i < data.length; i++) {
                goodsList.push(data[i])
              }
              this.setData({
                goodsList: goodsList,
                nothing: false,
              })
            } else {
              this.setData({
                nothing: true,
              })
            }
          }
        },
        fail: err => {
          wx.hideLoading()
          console.log('查询商品列表失败', err)
        }
      })
  },

  /**
   *  打开输入框
   */
  openInput(e) {
    //初始化
    this.setData({
      id: '',
      inputGoods: '',
      goodsImg: '',
      showInput: true,
      isChooseImg: true,
      nothing: false,
    })
  },

  /**
   * 关闭输入框
   */
  closeInput() {
    // 初始化
    this.setData({
      id: '',
      inputGoods: '',
      goodsImg: '',
      showInput: false,
      isChooseImg: true,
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
        inputGoods: value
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
          isChooseImg: false,
          goodsImg: res.tempFilePaths
        })
      },
      fail: err => {
        console.log('获取图片失败',err)
        wx.showToast({
          title: '网络错误！获取图片失败',
          icon:'none',
          duration:1000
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

    if (goods == "") {
      wx.showToast({
        title: '请填写商品名！',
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
      this.addGoods(goods, goodsImg)
    }
  },

  /**
   * 添加商品
   */
  addGoods(goods, goodsImg) {
    let imgFileID = [] //把图片以数组保存
    wx.showLoading({
      title: '添加中...',
    })
    for (let i = 0; i < goodsImg.length; i++) {
      const fileName = this.data.goodsImg[i]; //this.data.staffImg是数组类型，fileName转换字符串
      //console.log('fileName类型', fileName, typeof fileName)
      let cloudPath = "goodsImg/" + Date.now() + '.jpg'; // StaffImg/后面的内容为图片名称
      wx.cloud.uploadFile({
          cloudPath,
          filePath: fileName, // 文件路径（临时的），uploadFile的filePath类型要是字符串，才可以上传
        }).then(res => {
          wx.hideLoading()
          //console.log('uploadFile-then的fileID', res.fileID, 'fileID的类型', typeof res.fileID)
          imgFileID.push(res.fileID) //返回的res.fileID是字符串类型，把上传成功后返回的res.fileID压入（push）imgFileID数组中，这样写入数据库就是数组了
          //console.log('imgFileID', imgFileID, 'imgFileID类型', typeof imgFileID)
          if (imgFileID.length == this.data.goodsImg.length) {
            db.collection('goodsList')
              .add({
                data: {
                  goods: goods,
                  goodsImg: imgFileID,
                  updateTime: formatTime(new Date())
                },
                success: res => {
                  console.log('add-success', res.errMsg)
                  wx.hideLoading()
                  if (res.errMsg == "collection.add:ok") {
                    console.log('走add-if,添加成功', )
                    wx.showToast({
                      title: '添加成功',
                      icon: "success",
                      duration: 1000,
                    })
                    //设置初始值
                    this.setData({
                      total: 0,
                      page: 0,
                      goodsList: [],
                      isChooseImg: true,
                      showInput: false,
                    })
                    this.DocCount() //添加成功后，重新查询一遍将新添加的显示出来
                    this.getGoodsList(0)
                  }
                },
                fail: err => {
                  wx.hideLoading()
                  console.log('add-fail', err)
                  //添加失败，则把已经上传的图片删除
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

  /**
   * 长按
   */
  longPress(e) {
    let id = e.currentTarget.dataset.id
    //console.log('长按获取的id', id)
    let name = e.currentTarget.dataset.name
    //console.log('长按获取的name', name)
    let img = e.currentTarget.dataset.img
    //console.log('长按获取的img', img)
    wx.setStorageSync('BeforeName', name)
    wx.setStorageSync('BeforeImgFileId', img) //把长按获取的图片fileID存入缓存，给下面删除之前图片方法使用

    wx.showActionSheet({
      itemList: ['修改', '删除'],
      success: res => {
        if (res.tapIndex === 0) {
          //console.log('点击了修改')
          wx.navigateTo({
            url: './edit/edit?id=' + e.currentTarget.dataset.id,
          })
        }
        if (res.tapIndex === 1) {
          //console.log('点击了删除')
          //删除模式
          this.delete(id, name, img)
        }
      },
      fail: err => { //点击取消
        //console.log('点击了取消')
        //清除缓存
        wx.removeStorageSync('BeforeName')
        wx.removeStorageSync('BeforeImgFileId')
      }
    })
  },


  // 删除提示
  delete(id, name, img) {
    //console.log('delete里的id', id)
    wx.showModal({
      title: '温馨提醒',
      content: `确定删除 ${name} ? 删除后将不可恢复！`,
      confirmText: '确定删除',
      confirmColor: '#ff0080',
      cancelText: '取消',
      mask: true,
      success: res => {
        if (res.confirm) {
          // 跳转删除
          this.deleteGoods(id, img)
        }
      }
    })
  },

  // 删除商品
  deleteGoods(id, img) {
    wx.showLoading({
      title: '删除中...',
      mask: true
    })
    wx.cloud.deleteFile({
      fileList: img, //deleteFile的fileList是数组才能删除
      success: res => {
        //console.log('走deleteFile的success', res.errMsg)
        wx.hideLoading()
        if (res.errMsg == "cloud.deleteFile:ok") {
          db.collection('goodsList').doc(id).remove({
            success: res => {
              //console.log('remove-success', res.errMsg)
              if (res.errMsg == "document.remove:ok" && res.stats.removed > 0) {
                //console.log('走remove-if', )
                //清除缓存
                wx.removeStorageSync('BeforeName')
                wx.removeStorageSync('BeforeImgFileId')
                wx.showToast({
                  title: '删除成功',
                  icon: "success",
                  duration: 1000,
                })
                //设置初始值
                this.setData({
                  total: 0,
                  page: 0,
                  goodsList: []
                })
                this.DocCount() //删除成功后，重新查询一遍将新数据的显示出来
                this.getGoodsList(0)
              }
            },
            fail: err => {
              //清除缓存
              wx.removeStorageSync('BeforeName')
              wx.removeStorageSync('BeforeImgFileId')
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
        //console.log('deleteFile-fail', err)
        //清除缓存
        wx.removeStorageSync('BeforeName')
        wx.removeStorageSync('BeforeImgFileId')
        wx.hideLoading()
        wx.showToast({
          title: '删除图片失败',
          icon: 'none',
          duration: 1000,
        })
      }
    })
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