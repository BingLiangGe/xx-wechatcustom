// pages/HotelList/HotelList.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    hotelList: [],
    selectedStore: 0
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    this.data.hotelList.length
    var hotels = wx.getStorageSync('storeList')
    var selectedStore = wx.getStorageSync('selectedStore')
    if (hotels.length > 0) {
      this.setData ({
        hotelList: hotels,
        selectedStore: selectedStore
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

  /// 选择酒店
  onRow(e) {
    const hotel = e.currentTarget.dataset.hotel
    this.setData({
      selectedStore: hotel
    })
    wx.setStorageSync('selectedStore', hotel)
    wx.navigateBack()
  }
})