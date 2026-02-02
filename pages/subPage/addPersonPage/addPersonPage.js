// pages/subPage/addPersonPage/addPersonPage.js
var Net = require('../../../utils/config/network');

function GetWxMiniProgramUrlParam (url) {
  let theRequest = {};
  if(url.indexOf("#") != -1){
	  const str=url.split("#")[1];
	  const strs=str.split("&");
	  for (let i = 0; i < strs.length; i++) {
	  	theRequest[strs[i].split("=")[0]] = decodeURI(strs[i].split("=")[1]);
	  }
  }else if(url.indexOf("?") != -1){
	  const str=url.split("?")[1];
	  const strs=str.split("&");
	  for (let i = 0; i < strs.length; i++) {
	  	theRequest[strs[i].split("=")[0]] = decodeURI(strs[i].split("=")[1]);
	  }
  }
  return theRequest;
}
Page({

  /**
   * 页面的初始数据
   */
  data: {
    name: null
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

    this.checkLogin()
    console.log(options)
    if(options.q != "undefined"){//扫码进入
      const qrUrl = decodeURIComponent(options.q) // 获取到二维码原始链接内容
      console.log(qrUrl)
          //GetWxMiniProgramUrlParam() 这个方法是解析链接地址中的参数方法
         let param = GetWxMiniProgramUrlParam(qrUrl);//此处就是我们要获取的参数 json
          console.log(param)
          //比如我要得到orderId的值，直接取值即可
          let orderId = param.orderId;
          console.log("订单ID："+orderId);
          this.setData ({
            orderId: orderId
          })
    }
  },

  /// 检查登录是否过期
  checkLogin() {
    const currentStamp = Date.now() / 1000
    // console.log(currentStamp)
    var expireStamp = wx.getStorageSync('expireDate')
    if (expireStamp.length === 0) {
      expireStamp = 0
    }
    if (expireStamp === null) {
      expireStamp = 0
    }
    console.log(expireStamp)
    if (expireStamp === 0) {
      wx.setStorageSync('addPerson', true)
      wx.navigateTo({
        url: '/pages/login/login',
      })
      return
    }
    if (expireStamp > currentStamp) {
    } else {
      wx.setStorageSync('addPerson', true)
      wx.navigateTo({
        url: '/pages/login/login',
      })
    }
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
  onNavBack() {
    console.log('点击了')
    wx.redirectTo({
      url: '/pages/main/main',
    })
  },

  markInput(e) {
    const name = e.detail.value
    
    this.setData({
      name: name
    })
  },
  onSubmitTap() {
    var self = this
    Net.requestP("room/live/order/person/add", {orderId: this.data.orderId, name: this.data.name}, true, function (result) {
      // console.log("结果")
      console.log(result)
      wx.showToast({
        title: '添加成功',
      })
      setTimeout(() => {
        self.onNavBack()
      }, 1500)
    })
  }
})