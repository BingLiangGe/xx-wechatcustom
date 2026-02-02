// pages/subPage/couponSub/couponSub.js


Page({

  /**
   * 页面的初始数据
   */
  data: {
    qrcodeContent: "",
    coupon:{}
  },

  onCopyCouponCode(){
    let code=this.data.qrcodeContent
    console.log(code)
    //var that = this;
    wx.setClipboardData({
      //准备复制的数据
      data: code+'',
      success: function (res) {
        wx.showToast({
          title: '已复制到粘贴板',
        });
      }
    });
  },
  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

    var self = this
    const coupon=wx.getStorageSync('coupon')

    self.setData ({
      qrcodeContent: coupon.code,
      coupon:coupon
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

  }
})