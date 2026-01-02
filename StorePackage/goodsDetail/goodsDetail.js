// StorePackage/goodsDetail/goodsDetail.js
const app = getApp()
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
		hasCollection: false,
		Id: '',
		DataList: [],
		swiperImg: [],
	},

	/**
	 * 生命周期函数--监听页面加载
	 */
	onLoad: function (options) {
		let Id = options.id
		console.log('传过来的id', Id)

		// 获取全局变量
		app.isLogin()
		let UserLogin = app.globalData.UserLogin
		console.log('全局登录状态', UserLogin)
		this.setData({
			Id,
			UserLogin,
		})
		this.getDataInfo()

		if (UserLogin) {
			this.hasCollection()
		}
	},

	/**
	 * 生命周期函数--监听页面显示
	 */
	onShow: function (options) {},


	//查询信息
	getDataInfo() {
		let Id = this.data.Id
		console.log('需要查询的id：', Id)
		db.collection('GoodsList').where({
				'_id': Id
			})
			.get({
				success: res => {
					console.log('查询成功：', res)
					if (res.errMsg == "collection.get:ok") {
						this.setData({
							DataList: res.data,
							swiperImg: res.data[0].detailImg,
						})
					}
				},
				fail: err => {
					console.log('查询失败', err)
				}
			})
	},

	// 预览照片
	ViewImage(e) {
		console.log('点击图片', e, )
		wx.previewImage({
			urls: this.data.swiperImg,
			current: e.currentTarget.dataset.url
		});
	},


	// 检查自己是否已经收藏
	hasCollection() {
		let openId = app.globalData.openid
		let Id = this.data.Id
		db.collection('Collections')
			.where({
				'_openid': openId,
				'CollectionId': Id
			})
			.count({
				success: res => {
					if (res.errMsg == "collection.count:ok") {
						if (res.total > 0) {
							console.log("已收藏")
							this.setData({
								hasCollection: true // 已收藏
							})
						}
					}
				},
				fail: err => {
					console.log("检查是否已收藏失败", err)
				}
			})
	},

	// 收藏
	addCollection() {
		if (this.data.UserLogin) {
			// 检查登录状态
			if (this.data.hasCollection) {
				wx.showToast({
					title: '已收藏',
					duration: 1000,
					icon: 'none'
				})
				return
			} else {
				// 未收藏，开始收藏
				db.collection('Collections')
					.add({
						data: {
							CollectionType: 'goods',
							CollectionId: this.data.Id,
							storeName: this.data.DataList[0].storeName,
							coverImg: this.data.DataList[0].coverImg,
							goodsName: this.data.DataList[0].goodsName,
                            Price: this.data.DataList[0].Price,
                            PriceUnit: this.data.DataList[0].PriceUnit,
							CollectionTime: formatTime(new Date())
						},
						success: res => {
							if (res.errMsg == "collection.add:ok") {
								this.setData({
									hasCollection: true
								})
								wx.showToast({
									title: '收藏成功',
									mask: true,
									duration: 1000,
									icon: 'success'
								})
							}
						},
						fail: err => {
							wx.showToast({
								title: '网络错误！收藏失败',
								duration: 1000,
								icon: 'none'
							})
						}
					})
			}
		} else {
			wx.showToast({
				title: '请先登录后再收藏！',
				icon: 'none',
				duration: 1000,
			})
		}
	},

	// 打电话预约
	CallPhone(e) {
		console.log('点击了拨打电话', e, e.currentTarget.dataset.phone)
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
						success: res => {},
						fail: err => {
							console.log(err)
						}
					})
				}
			},
			fail: err => {
				console.log(err)
			}
		})

	},

	// 跳转到店铺
	goStore(e) {
		let id = e.currentTarget.dataset.id
		let url = '../../StorePackage/storeDetail/storeDetail'
		wx.redirectTo({
			url: `${url}?id=${id}`,
		})

	},

	/**
	 * 用户点击右上角分享
	 */
	//分享给朋友
	onShareAppMessage: function () {
		var share_title = this.data.DataList[0].goodsName
		return {
			title: share_title,
		}
	},

	/**
	 * 页面上拉触底事件的处理函数
	 */
	onReachBottom: function () {},
})