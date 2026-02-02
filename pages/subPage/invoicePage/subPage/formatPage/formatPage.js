// pages/subPage/invoicePage/subPage/formatPage/formatPage.js
Page({

  /**
   * 页面的初始数据
   */
  data: {
    formats: ['PDF','XML','OFD'],
    selectedFormat: "PDF"
  },


  onSelectTitle(e){
    var self = this
    var item = e.currentTarget.dataset.id;

    self.setData({
      selectedFormat:item
    })

    wx.setStorageSync('billFormat', item)
    // wx.setStorageSync('billCompanyId', item.id)
    console.log(item)
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    var selectedType=wx.getStorageSync('billFormat')
    if(selectedType){
      this.setData({
        selectedFormat:selectedType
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

  }
})