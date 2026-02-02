// pages/subPage/coupon/coupon.js
const app = getApp()
var windWidth = wx.getSystemInfoSync().windowWidth;

var Net = require('../../utils/config/network');
Page({

  /**
   * 页面的初始数据
   */
  data: {
    status:0,
    bars: [
      {
        title: '未使用',
        index: 0,
        items: [
          /*
          {
            name: '亚朵酒店',
            couponName: '8折优惠券',
            startDate: '2025-05-01',
            endDate: '2025-10-01',
            expired: 0,
            id: '12345677777889'
          },
          {
            name: '亚朵酒店',
            couponName: '500元抵扣券',
            startDate: '2025-05-01',
            endDate: '2025-10-01',
            expired: 0,
            id: '12345677777889'
          }
          */
        ]
      },
      {
        title: '已使用',
        index: 1,
        items: [
          /*
          {
            name: '亚朵酒店',
            couponName: '7折优惠券',
            startDate: '2025-04-01',
            endDate: '2025-05-01',
            expired: 1,
            id: '12345677777889'
          },
          {
            name: '亚朵酒店',
            couponName: '100元抵扣券',
            startDate: '2025-04-01',
            endDate: '2025-05-01',
            expired: 1,
            id: '12345677777889'
          }
          */
        ]
      }
    ],
    selectedIndex: "true",
    selectedBar: null,
    couponList:[]
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const height = app.getSafeHeight()
    this.setData({
      screenWidth:  windWidth,
      safeHeight: height
    })
    this.setData ({
      selectedBar: this.data.bars[0]
    })

    this.getCouponList(1);
  },


  getCouponList(status){
    var self = this
    
    const param = {
      phone:  wx.getStorageSync('phone'),
      status:status,
    }

   Net.requestP("api/coupon/list", param, false, function (result) {
      console.log(result);

      if(result.code==200){

        
      self.setData ({
        couponList: result.data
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

  selectedBar: function (e) {
    var self = this
    const bar = e.currentTarget.dataset.bar
    var status=0;
    console.log(bar)
    

    if(bar=='true'){
      status=1;
    }else{
      status=0;
    }
    self.setData ({
      selectedIndex: bar,
      selectedBar: bar,
      status:status
    })

    console.log(status)

    self.getCouponList(status);

  },

  onTapCoupon: function (e) {
    const coupon = e.currentTarget.dataset.coupon
    console.log(coupon)

    if(coupon.status==0){
      
    }else{
      wx.setStorageSync('coupon', coupon)

    wx.navigateTo({
      url: '/pages/subPage/couponSub/couponSub',
    })
    }
    
  }
})