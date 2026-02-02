// pages/minePage/minePage.js
const defaultAvatarUrl = '/images/ic_default_user.png'
var Net = require('../../utils/config/network');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    iphoneNumber: wx.getStorageSync('phone'),
    userInfo: {
      iphoneNumber: ''
    },
    userInfo2: {
      avatarUrl: defaultAvatarUrl,
    },
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // var userInfo = wx.getStorageSync('userInfo')
    // console.log(userInfo)
    // if (userInfo != null) {
    //   this.setData({
    //     userInfo: userInfo,
    //     iphoneNumber: this.formatPhoneNumber(userInfo.phone)
    //   })
    // }


    var phone = wx.getStorageSync('phone')
    var mask=this.maskPhone(phone)
    this.setData({
      iphoneNumber: mask
      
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
            title: '切换成功',
            icon: 'none'
          })

          var mask=self.maskPhone(phone)
          self.setData({
            iphoneNumber: mask
            
          })
          // self.onToMainPage()
        })
      },
    })
  },



   maskPhone(phone) {
    if (!phone) return '';
    return phone.replace(/^(\d{3})\d{4}(\d{4})$/, '$1****$2');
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

  onChooseAvatar(e) {
    const { avatarUrl } = e.detail
    console.log(e.detail)
    this.setData({
      "userInfo2.avatarUrl": avatarUrl,
    })
  },
  ///  保留前3位和后4位，中间替换为****
  formatPhoneNumber(phone) {
    // 保留前3位和后4位，中间替换为****
    return phone.replace(/(\d{3})\d{4}(\d{4})/, '$1****$2');
  },

  /// 切换手机号
  onSelectedSwitch() {
    
  },

  onSelectedOrderList() {
    wx.navigateTo({
      url: '/pages/subPage/workOrder/workOrder',
    })
  },

  onLogout() {
    wx.showModal({
      title: '提示',
      content: '确定退出登录吗？',
      complete: (res) => {
        if (res.confirm) {
          wx.setStorageSync('expireDate', 0)
          wx.setStorageSync('token', null)
          wx.setStorageSync('userInfo', null)
          wx.redirectTo({
            url: '/pages/login/login',
          })

          wx.clearStorageSync()
        }
      }
    })


    
  }
})