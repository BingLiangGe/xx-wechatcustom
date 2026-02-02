// pages/login/login.js
var Net = require('../../utils/config/network');
const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    isAgree: false,
    loginTitle: '未登录，手机号授权登录后 \n 即可查看入住订单'
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const height = app.getSafeHeight()
    const width = app.getSafeWidth()
    this.setData({
      screenWidth:  width,
      safeHeight: height
    })
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {

  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {

  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  /**
   * 页面相关事件处理函数--监听用户下拉动作
   */
  onPullDownRefresh() {

  },

  /**
   * 页面上拉触底事件的处理函数
   */
  onReachBottom() {

  },

  /**
   * 用户点击右上角分享
   */
  onShareAppMessage() {

  },
  /// 同意用户协议
  agreePrivacy() {
    wx.showModal({
      title: '温馨提示',
      content: '请您仔细阅读并充分理解相关隐私政策，点击同意即代表您已阅读该隐私政策',
      cancelText: '不同意',
      cancelColor: '#FE475E',
      confirmBtnText : '同意' ,
      complete: (res) => {
        if (res.confirm) {
          /// 提交信息
          this.setData({
            isAgree: true
          })
        }
      }
    })
  },
  lookPrivacy() {
    wx.navigateTo({
      url: '/pages/subPage/PrivacyPage/PrivacyPage',
    })
  },

  getPhoneNumber (e) {
    var self = this;
    console.log(e.detail)
    console.log(e.detail.code)  // 动态令牌
    console.log(e.detail.errMsg) // 回调信息（成功失败都会返回）
    console.log(e.detail.errno)  // 错误码（失败时返回）
    const encryptedData = e.detail.encryptedData
    const iv = e.detail.iv
    const code = e.detail.code

    if (e.detail.errMsg !== 'getPhoneNumber:ok') {
      wx.showToast({
        title: '授权失败，请重新授权',
        icon: 'none'
      })
      return
    }
    wx.login({
      success: (res) => {
        console.log(res)
        wx.showLoading({
          title: '正在登录...',
        })
        const param = { 
          code: res.code,
          //loginCode: res.code,
          encryptData: encryptedData,
          iv: iv
        }
        Net.requestP('/api/wx/login',param, false, function (res){
          // const expire = result.expire
          // console.log('有效时间：' + expire)

          // wx.setStorageSync('token', result.token)
          // wx.setStorageSync('userInfo', result)
          // const expireStamp = parseInt(Date.now()/1000) + expire
          // console.log(expireStamp)
          // wx.setStorageSync('expireDate', expireStamp)

          var phone="";
          for (let i = 0; i < res.data.length; i++) {
            console.log(res.data[i].phone);

            phone=res.data[i].guests.phone;
        }

          wx.setStorageSync('isLogin', true)
          wx.setStorageSync('phone', phone)
          wx.setStorageSync('userInfo', res.data)
          
          wx.hideLoading()
          wx.showToast({
            title: '登录成功',
            icon: 'none'
          })
          self.onToMainPage()
        })
      },
    })
  },

  onToMainPage() {
    const addPerson = wx.getStorageSync('addPerson')
    if (addPerson === true) {
      wx.navigateBack()
    } else {
      wx.reLaunch({
        url: '/pages/main/main',
      })
    }
    
  }
})