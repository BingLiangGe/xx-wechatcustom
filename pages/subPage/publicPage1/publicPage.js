// pages/subPage/publicPage/publicPage.js
var Net = require('../../../utils/config/network');

const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    qrcodeContent: '66789393'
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
    var selectedStore = wx.getStorageSync('selectedStore')
    var publicDevice = wx.getStorageSync('publicDevice')
    this.setData({
      publicDevice: publicDevice,
      selectedStore: selectedStore
    })
    this.onGetPublicData()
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

  /// 获取公共区域的数据
  onGetPublicData() {
    let islogin = Net.checkLogin()
    if (islogin === false) {return}
    var self = this
    Net.requestP("store/nav/entrance/door", {id: this.data.selectedStore.id}, true, function (result) {
      // console.log("结果")
      console.log(result)
      self.setData ({
        qrcodeContent: result
      })
    })
  },
  /**
   *  获取订单二维码
   */
  getOrderPasswordQrcode() {
    let islogin = Net.checkLogin()
    if (islogin === false) {
      this.setData({
        qrcodeContent: this.randomString()
      })
      return
    }
    this.onGetPublicData()
  },

  /// 生成随机字符串
  randomString(length = 8) {
    return Math.random().toString(36).slice(2, 2 + length).padEnd(length, '0');
}
})