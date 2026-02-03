var Net = require('../../utils/config/network');

Page({
  data: {
    coupon: null,
    couponInfo:{},
    couponData:{},
    couponName:'确认核销',
    couponStatus:false
  },


  onLoad(){
    this.getCouponData();
  },

  // 扫码
  scanCode() {
    var self = this

    wx.scanCode({
      scanType: ['qrCode'],
      success: res => {
        console.log('扫码内容：', res.result)

        self.getCouponInfo(res.result);

        // ⚠️ 不管扫什么码，直接模拟一份优惠数据
        const mockCoupon = {
          code: res.result,
          name: '早餐劵',
          amount: '1人',
          expireTime: '2026-12-31',
          used: false
        }

        this.setData({
          coupon: mockCoupon
        })
      },
      fail: () => {
        wx.showToast({
          title: '扫码取消',
          icon: 'none'
        })
      }
    })
  },



  getCouponData(){
    var self = this
    
    const param = {
      
    }

   Net.requestP("api/coupon/data", param, false, function (result) {
      console.log(result);

      if(result.code==200){

        
      self.setData ({
        couponData: result.data
      })
         
      }
   })

  },



  getCouponInfo(code){
    var self = this
    
    const param = {
      code:code,
    }

   Net.requestP("api/coupon/info", param, false, function (result) {
      console.log(result);

      if(result.code==200){

        
      self.setData ({
        couponInfo: result.data
      })
         
      }
   })

  },



  // 确认核销
  confirmUse() {
    wx.showModal({
      title: '确认核销',
      content: '确定要核销该优惠吗？',
      success: res => {
        if (res.confirm) {
          this.setData({
            'coupon.used': true
          })

          var self = this
    
    const param = {
      code:  self.data.coupon.code
    }

    //这里请求接口
      Net.requestP("api/coupon", param, false, function (result) {
          console.log(result);

          if(result.code==200){

            self.setData ({
              couponName:"已核销",
              couponStatus:true
            })
            
          // self.setData ({
          //   couponList: result.data
          // })

          wx.showToast({
            title: '核销成功',
            icon: 'success'
          })
            
          }else{
            wx.showToast({
              title: result.message,
            })
          }
      })

      //这里请求接口



          
        }
      }
    })
  }
})
