// StorePackage/addBanner/addBanner.js
const app = getApp()
const db = wx.cloud.database()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    StoreID: '',
    imgList: [],
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad: function (options) {
    console.log('添加轮播图onLoad执行了')
    this.getFixedStoreInfo()
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow: function () {
    console.log('添加轮播图onShow执行了')
  },

  //查询商店信息
  getFixedStoreInfo() {
    let openId = app.globalData.openid
    db.collection('FixedStore').where({
        '_openid': openId
      })
      .get()
      .then(res => {
        console.log('查询定点商店信息成功', res)
        if (res.errMsg == "collection.get:ok") {
          this.setData({
            StoreID: res.data[0]._id,
            imgList: res.data[0].bannerImg,
          })
        }
      })
  },



  // 选择照片
  ChooseImage() {
    wx.chooseImage({
      count: 5, //可选择图片数
      sizeType: ['compressed'], //压缩图
      sourceType: ['album'], //从相册选择
      success: (res) => {
        if (this.data.imgList.length != 0) {
          this.setData({
            imgList: this.data.imgList.concat(res.tempFilePaths)
          })
        } else {
          this.setData({
            imgList: res.tempFilePaths
          })
        }
      }
    });
  },

  // 预览照片
  ViewImage(e) {
    wx.previewImage({
      urls: this.data.imgList,
      current: e.currentTarget.dataset.url
    });
  },

  // 删除照片
  DelImg(e) {
    console.log('点击了X删除图片，图片的index', e.currentTarget.dataset.index, '要删除的图片', e.currentTarget.dataset.img)
    if (e.currentTarget.dataset.img.includes('http://') || e.currentTarget.dataset.img.includes('wxfile://')) {
      wx.showModal({
        title: '提示',
        content: '确定要删除这张照片吗？',
        cancelText: '取消',
        confirmText: '确定',
        success: res => {
          if (res.confirm) {
            console.log('删除临时图片成功', )
            this.data.imgList.splice(e.currentTarget.dataset.index, 1);
            this.setData({
              imgList: this.data.imgList
            })
          }
        }
      })
    }
  },


  // 提交信息前进行数据校验
  Submit(e) {
    let ImgList = this.data.imgList
    console.log('提交按钮里的ImgList', ImgList, 'ImgList类型：', typeof ImgList)

      // 图片为空时报错
      if (ImgList.length == 0) {
        wx.showToast({
          title: '图片不能为空,最少需要一张',
          icon: 'none',
          mask: true,
          duration: 1000
        })
        return;
      }
      if (ImgList.length < 5) {
        wx.showToast({
          title: '图片不能少于5张',
          icon: 'none',
          mask: true,
          duration: 1000
        })
        return;
      }
      if (ImgList.length > 5) {
        wx.showToast({
          title: '图片不能大于5张',
          icon: 'none',
          mask: true,
          duration: 1000
        })
        return;
      }
      // 上传图片
      this.UploadImages()
    
  },


  // 上传图片
  UploadImages() {
    let StoreID = this.data.StoreID
    let imgFileID = [] //把图片以数组保存
    for (let i = 0; i < this.data.imgList.length; i++) {
      const fileName = this.data.imgList[i]; //this.data.imgList是数组类型，把imgList转换字符串fileName
      console.log('imgList：', this.data.imgList, 'imgList的类型：', typeof this.data.imgList)
      console.log('fileName：', fileName, 'fileName的类型：', typeof fileName)
      if (fileName.includes('http://') || fileName.includes('wxfile://')) {
        wx.showLoading({
          title: '上传图片...',
          mask: true
        })
        const cloudPath = "StoreBannerImg/" + Date.now() + Math.floor(Math.random(0, 1) * 10000000) + '.jpg'; // HouseImg/后面的内容为图片名称
        wx.cloud.uploadFile({
            cloudPath,
            filePath: fileName, //filePath需要字符串才能上传
          })
          .then(res => {
            wx.hideLoading()
            console.log('图片上传成功', res)
            console.log('返回的fileID：', res.fileID)
            console.log('fileID的类型：', typeof res.fileID)
            imgFileID.push(res.fileID) //返回的res.fileID是字符串类型，把上传成功后返回的res.fileID压入（push）imgFileID数组中，这样写入数据库就是数组了
            console.log('imgFileID：', imgFileID, 'imgFileID类型：', typeof imgFileID)

            db.collection('FixedStore').doc(StoreID).update({
              data: {
                bannerImg: imgFileID
              },
              success: res => {
                if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
                  console.log('更新数据表里的轮播图成功', res.stats.updated)
                  this.setData({
                    imgList: imgFileID
                  })
                  wx.showToast({
                    title: '添加成功',
                    icon: "success",
                    mask: true,
                    duration: 1000
                  })
                }
              },
              fail: err => {
                console.log('添加轮播图失败', err)
                wx.cloud.deleteFile({
                  fileList: imgFileID, //deleteFile的fileList是数组才能删除
                  success: res => {
                    if (res.errMsg == "cloud.deleteFile:ok") {
                      console.log('删除已上传的图片成功！', res)
                      wx.showToast({
                        title: '添加失败！请稍后再试',
                        icon: 'none',
                        mask: true,
                        duration: 1000,
                      })
                    }
                  },
                  fail: err => {
                    console.log('删除已上传的图片失败！', err)
                  }
                })
              }
            })
          })
          .catch(err => {
            // uploadFile上传图片失败
            wx.hideLoading()
            console.log('上传图片失败！', err)
            wx.showToast({
              title: '上传失败！',
              icon: 'none',
              mask: true,
              duration: 1000,
            })
          })
       }
    }
  },

  // 删除图片
  delelAllImg() {

    let imgFileID = String(this.data.imgList)
    console.log('点击了删除图片', imgFileID)
    if (imgFileID.includes('cloud://')) {
      wx.showModal({
        title: '删除提示',
        content: '删除全部已上传的图片',
        cancelText: '取消',
        confirmText: '确定',
        success: res => {
          if (res.confirm) {
            let imgFileID = this.data.imgList
            wx.cloud.deleteFile({
              fileList: imgFileID, //deleteFile的fileList是数组才能删除
              success: res => {
                if (res.errMsg == "cloud.deleteFile:ok") {
                  console.log('删除已上传的图片成功！', res)
                  let StoreID = this.data.StoreID
                  db.collection('FixedStore').doc(StoreID).update({
                    data: {
                      bannerImg: []
                    },
                    success: res => {
                      console.log('清除数据表成功', res)
                      if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
                        console.log('删除数据表里的轮播图数据成功', res.stats.updated)
                        this.onLoad()
                      }
                    },
                    fail: err => {
                      console.log('删除数据库轮播图数据失败', err)
                      wx.showToast({
                        title: '删除图片失败！',
                        icon: 'none',
                        mask: true,
                        duration: 1500
                      })
                    }
                  })
                }
              },
              fail: err => {
                console.log('删除已上传的图片失败！', err)
              }
            })
          }
        }
      })

    }
  }
})