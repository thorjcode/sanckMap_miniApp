// Adminpackage/companyInfo/companyInfo.js
const db = wx.cloud.database()
Page({

	/**
	 * 页面的初始数据
	 */
	data: {
        bannerImg:[],
		CuisineList: [],
		CityList: [],
	},

	/**
	 * 生命周期函数--监听页面加载
	 */
	onLoad: function (options) {

	},
	/**
	 * 生命周期函数--监听页面显示
	 */
	onShow: function () {
        this.getHomeBanner()
		this.getCuisine()
        this.getHotCity()
    },
    
	//获取轮播图
	getHomeBanner() {
		db.collection('HomeBanner')
			.get({
				success: res => {
					console.log('获取轮播图成功', res, )
					if (res.errMsg == "collection.get:ok") {
						this.setData({
							bannerImg: res.data[0].bannerImg,
						})
					}
				},
				fail: err => {
					console.log('获取轮播图失败', err)
				}
			})
	},
	//获取菜系
	getCuisine() {
		db.collection('SysCuisine')
			.get({
				success: res => {
					console.log('获取菜系成功', res, )
					if (res.errMsg == "collection.get:ok") {
						this.setData({
							CuisineList: res.data,
						})
					}
				},
				fail: err => {
					console.log('获取菜系失败', err)
				}
			})
	},

	//获取城市
	getHotCity() {
		db.collection('HotCity')
			.get({
				success: res => {
					console.log('获取热门城市成功：', res, )
					if (res.errMsg == "collection.get:ok") {
						this.setData({
							CityList: res.data,
						})
					}
				},
				fail: err => {
					console.log('获取热门城市失败：', err)
				}
			})
    },
    
	//添加轮播图
	addBanner() {
		wx.navigateTo({
			url: '../addBanner/addBanner',
		})
    },
    
	//添加菜系
	addCuisine() {
		wx.navigateTo({
			url: '../addCuisine/addCuisine',
		})
	},

	//热门城市
	addHotCity() {
		wx.navigateTo({
			url: '../addHotCity/addHotCity',
		})
	},


	/**
	 * 长按菜系
	 */
	ClongPress(e) {
		let id = e.currentTarget.dataset.id.trim()
		console.log('长按获取的id', id)
		let name = e.currentTarget.dataset.name
		console.log('长按获取的name', name)
		let img = e.currentTarget.dataset.img
		console.log('长按获取的img', img, typeof img)

		wx.showActionSheet({
			itemList: ['删除'],
			success: res => {
				if (res.tapIndex === 0) {
					this.deleteC(id, name, img)
				}
			},
			fail: err => {}
		})
	},
	// 删除提示
	deleteC(id, name, img) {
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
					this.deleteSudoku(id, img)
				}
			}
		})
	},

	// 删除功能
	deleteSudoku(id, img) {
		wx.showLoading({
			title: '删除中...',
			mask: true
		})
		console.log('要删除的图片：', img)
		wx.cloud.deleteFile({
			fileList: img, //deleteFile的fileList是数组才能删除
			success: res => {
				console.log('走deleteFile的success', res.errMsg)
				wx.hideLoading()
				if (res.errMsg == "cloud.deleteFile:ok") {
					console.log('要删除的菜系ID：', id, typeof (id))
					
					db.collection('SysCuisine').doc(id)
						.remove({
							success: res => {
								if (res.errMsg == "document.remove:ok" && res.stats.removed > 0) {
									wx.showToast({
										title: '删除成功',
										icon: "success",
										duration: 1000,
									})
									this.onShow()
								}
							},
							fail: err => {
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
				console.log('走deleteFile的fail', err)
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
	 * 长按城市
	 */
	HlongPress(e) {
		console.log(e)
		let id = e.currentTarget.dataset.id.trim()
		let name = e.currentTarget.dataset.name
		console.log('长按获取的name', name)
		wx.showActionSheet({
			itemList: ['删除'],
			success: res => {
				if (res.tapIndex === 0) {
					this.deleteHtips(id, name)
				}
			},
			fail: err => {}
		})
	},

	// 删除提示
	deleteHtips(id, name) {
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
					this.deleteCity(id)
				}
			}
		})
	},

	// 删除功能
	deleteCity(id) {
		wx.showLoading({
			title: '删除中...',
			mask: true
		})
		console.log('要删除的城市ID：', id, typeof (id))
		db.collection('HotCity').doc(id)
		.remove({
			success: res => {
				wx.hideLoading()
				console.log('删除城市成功：', res)
				if (res.errMsg == "document.remove:ok" && res.stats.removed > 0) {
					wx.showToast({
						title: '删除成功',
						icon: "success",
						duration: 1000,
					})
					this.onShow()
				}
			},
			fail: err => {
				wx.hideLoading()
				console.log('删除城市失败：', err)
				wx.showToast({
					title: '删除失败！',
					icon: 'none',
					duration: 1000,
				})
			}
		})
	},

})