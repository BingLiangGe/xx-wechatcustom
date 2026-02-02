var Net = require('../../../../utils/config/network');

const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {

    selectedOrderData:{},
    listData:[]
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


    const selectedOrderData = wx.getStorageSync('selectedOrderData') || '';

    var self = this;

    if(selectedOrderData !=''){

      // newArr.push(storeList[0]);
      self.setData({
        selectedOrderData:  selectedOrderData
      })

      self.getEvaluateList();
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


  getEvaluateList(){
    //
    //remark
    //active

    var self = this;

    const param = {
      submitPhone:  wx.getStorageSync('phone'),
      hotelId:self.data.selectedOrderData.store.id,
      roomId:self.data.selectedOrderData.room.id,
    }

    console.log(1111)

   Net.requestP("api/evaluate/record/list", param, false, function (result) {
      console.log(result);

      if(result.code==200){

        
        self.setData({
          listData:  result.data
        })
         
      }
   })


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