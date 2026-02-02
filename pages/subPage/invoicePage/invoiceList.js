
var Net = require('../../../utils/config/network');

const app = getApp()

Page({

  /**
   * 页面的初始数据
   */
  data: {

    activeTab: "used",
    list: [
      {
        id: 1,
        title: '7折优惠券',
        start: '2025-04-01',
        end: '2025-04-20'
      },
      {
        id: 2,
        title: '￥100抵扣券',
        start: '2025-04-20',
        end: '2025-04-30'
      }
    ],
    billRecordList:[],
    status:0,
    type:3
  },

  //查看明细
  details: function (e) {
    console.log(e)
    var id = parseInt(e.currentTarget.dataset.id)
    console.log(id)


    const billRecord = this.data.billRecordList.find(v => v.id === id);
    wx.setStorageSync('billRecord', billRecord)

    wx.navigateTo({
      url: '/pages/subPage/invoicePage/details',
    })
    console.log(billRecord)
  },

  activeTab2(){
    var self = this
    self.setData ({
      activeTab: "unused",
      status:1
    })

    this.getBillRecordList();
  },



  activeTab1(){
    var self = this
    self.setData ({
      activeTab: "used",
      status:0
    })

    this.getBillRecordList();
  },


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const height = app.getSafeHeight()-150
    const width = app.getSafeWidth()
    this.setData({
      screenWidth:  width,
      safeHeight: height
    })

   
  },



  addInvoice(){



    const storeList = wx.getStorageSync('storeList') || [];
    if(storeList.length==0){
      wx.showModal({
        title: '提示',
        content: '该功能需要先登录后才能访问',
        complete: (res) => {
          if (res.confirm) {
            wx.navigateTo({
              url: '/pages/login/login',
            })
          }
        }
      })
      return
    }

    wx.navigateTo({
      url: '/pages/subPage/invoicePage/invoicePage',
    })
  },


  getBillRecordList(){
    var self = this
    const selectedOrderData = wx.getStorageSync('selectedOrderData') || '';
    
    const param = {
      phone:  wx.getStorageSync('phone'),
      status:this.data.status,
      type:this.data.type,
      hotelId:selectedOrderData.store.id,
    }

   Net.requestP("api/bill/record", param, false, function (result) {
      console.log(result);

      if(result.code==200){

        
      self.setData ({
        billRecordList: result.data
      })
         
      }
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

    this.getBillRecordList();
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {
    this.getBillRecordList();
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