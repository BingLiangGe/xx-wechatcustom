// pages/subPage/reviewPage/reviewPage.js
const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    reviews: [],
    selectedOrderData:{}

  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const height = app.getSafeHeight()
    const width = app.getSafeWidth()
    

    const selectedOrderData = wx.getStorageSync('selectedOrderData') || '';
    const newArr = [];
    
    if(selectedOrderData !=''){

      // newArr.push(storeList[0]);
      this.setData({
        selectedOrderData:  selectedOrderData
      })
    }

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

  onEditReview(e) {

    var id = parseInt(e.currentTarget.dataset.item)
    console.log(id)

    const sleectRoomData = this.data.reviews.find(v => v.id === id);
    wx.setStorageSync('sleectRoomData', sleectRoomData)

    wx.navigateTo({
      url: '/pages/subPage/reviewSub/editPage/editPage',
    })
  },
  onTeasingPage() {
    wx.navigateTo({
      url: '/pages/subPage/reviewSub/teasingPage/teasingPage',
    })
  },

  onHistoryPage() {
    wx.navigateTo({
      url: '/pages/subPage/reviewSub/historyPage/historyPage',
    })
  }
})