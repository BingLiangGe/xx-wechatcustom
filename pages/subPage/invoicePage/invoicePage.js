

var Net = require('../../../utils/config/network');

const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    remark: '',
    showModal: false,
    time: '2025-05-09 16:46',
    date: new Date().toISOString().slice(0, 10), // 初始化日期,
    billType:'',
    billEmail:'',
    billFormat:'',
    billCompanyId:'',
    billCompanyName:''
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

    wx.setStorageSync('billFormat', 'PDF')
    wx.setStorageSync('billType', '企业单位')


    

  },

  initStr(){
    var billType=wx.getStorageSync('billType')
    if(billType){
      this.setData({
        billType:billType
      })
    }else{
      this.setData({
        billType:'企业单位'
      })
    }

    var billFormat=wx.getStorageSync('billFormat')
    if(billFormat){
      this.setData({
        billFormat:billFormat
      })
    }else{
      this.setData({
        billFormat:'PDF'
      })
    }

    var billEmail=wx.getStorageSync('billEmail')
    if(billEmail){
      this.setData({
        billEmail:billEmail
      })
    }else{
      this.setData({
        billEmail:'必填'
      })
    }

    var billCompanyId=wx.getStorageSync('billCompanyId')
    var billCompanyName=wx.getStorageSync('billCompanyName')
    if(billCompanyId){
      this.setData({
        billCompanyId:billCompanyId,
        billCompanyName:billCompanyName
      })
    }else{
      this.setData({
        billCompanyName:'必选'
      })
    }
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {
    this.initStr();
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.initStr();
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {
    this.initStr();
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  markInput: function (e) {
    this.data.remark = e.detail.value
  },

  //提交申请
  onSubmitTap: function() {
    
    const selectedOrderData = wx.getStorageSync('selectedOrderData') || '';

    var self = this
    const param = {
      phone:  wx.getStorageSync('phone'),
      remark: self.data.remark,
      hotelId:selectedOrderData.store.id,
      orderId:selectedOrderData.id,
      roomId:selectedOrderData.roomId,
      type:  wx.getStorageSync('billType'),
      mail:  wx.getStorageSync('billEmail'),
      format:  wx.getStorageSync('billFormat'),
      companyId:  wx.getStorageSync('billCompanyId'),
    }

   Net.requestP("api/bill/add", param, false, function (result) {
      console.log(result);

      if(result.code==200){
        
        setTimeout(() => {
          wx.showToast({
            title: '申请成功',
            icon: 'success'
          })
      }, 1000)

        wx.navigateBack({
          delta: 1 // 返回的页面数，如果 delta 大于现有页面数，则返回到首页。
        });
      
      }
   })

  },
  /// 选择发票类型
  onSelectedType() {
    wx.navigateTo({
      url: '/pages/subPage/invoicePage/subPage/typePage/typePage',
    })
  },
  /// 接收邮箱
  onEmailPage() {
    wx.navigateTo({
      url: '/pages/subPage/invoicePage/subPage/emailPage/emailPage',
    })
  },
  /// 选择发票格式
  onSelectedFormat() {
    wx.navigateTo({
      url: '/pages/subPage/invoicePage/subPage/formatPage/formatPage',
    })
  },
  /// 发票抬头
  onSelectedTitle() {
    wx.navigateTo({
      url: '/pages/subPage/invoicePage/subPage/titlePage/titlePage',
    })
  },
})