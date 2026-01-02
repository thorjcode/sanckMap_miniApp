// Adminpackage/moveStoreAudit/moveStoreAudit.js
const db = wx.cloud.database()
const {
    formatTime
} = require("../../utils/util.js")

Page({

    /**
     * 页面的初始数据
     */
    data: {
        Id:'',
        StatusList:'',
    },

    /**
     * 生命周期函数--监听页面加载
     */
    onLoad: function (e) {
        let id = e.id
        this.setData({
            Id: id
        })
        //console.log('从商店管理传过来的id', id)
        this.EntrustDetail(id)
    },

    // 查询详细信息
    EntrustDetail(id) {
        wx.showLoading({
            title: '查询中...',
            mask: true
        })
        db.collection('UserList').where({
            '_id': id
        }).get({
            success: res => {
                wx.hideLoading()
                //console.log('申请详情查询成功', )
                if (res.errMsg == "collection.get:ok" && res.data.length > 0) {
                    let data = res.data
                    this.setData({
                        showButton: true,
                        StatusList: data,
                    })
                }
            },
            fail: res => {
                wx.hideLoading()
                //console.log('获取失败', res)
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
            title: '正在删除...',
            mask: true
        })
        const _ = db.command
        db.collection('UserList').doc(Id).update({
            data: {
                moveMerchants: false,
                moveApply: false,
                moveAudit: _.remove(),
                bossName: _.remove(),
                bossPhone: _.remove(),
                StoreName: _.remove(),
                Storelocation: _.remove(),
                StoreIntro: _.remove(),
                moveApplyTime: _.remove(),
            },
            success: res => {
                //console.log('删除商家成功', res.stats.updated)
                wx.hideLoading()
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
                wx.hideLoading()
                //console.log('删除商家失败', err)
                wx.showToast({
                    title: '删除失败！',
                    icon: 'none',
                    duration: 1000,
                })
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


    // 发布按钮
    DoPublishing() {
        wx.showModal({
            title: '确认提示',
            content: `确定通过审核吗?`,
            success: res => {
                if (res.confirm) {
                    // 发布
                    this.publish()
                }
            }
        })
    },

    // 发布
    publish() {
        let Id = this.data.Id
        let userInfo = wx.getStorageSync('UserInfo')
        let auditor = userInfo.nickName
        db.collection('UserList').doc(Id).update({
            data: {
                moveAudit: true,
                moveMerchants: true,
                moveAuditor:auditor,
                moveAuditTime: formatTime(new Date()),
            },
            success: res => {
                if (res.errMsg == "document.update:ok" && res.stats.updated > 0) {
                    // 发布成功，返回审核列表
                    wx.navigateBack({
                        delta: 1
                    })
                } else {
                    wx.showToast({
                        title: '通过审核失败！',
                        icon: 'none',
                        duration: 1000
                    })
                }
            },
            fail: err => {
                wx.showToast({
                    title: '通过审核失败！',
                    icon: 'none',
                    duration: 1000
                })
            }
        })
    },
})