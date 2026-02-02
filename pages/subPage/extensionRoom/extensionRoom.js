// pages/subPage/continuePage/continuePage.js

var Net = require('../../../utils/config/network');
const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    remark: '',
    showModal: false,
    time: '',
    date: new Date().toISOString().slice(0, 10), // 初始化日期

    userInfo: {},
    roomArray:[],
    roomIndex:0,
    sleectRoomData:{}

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

    var self = this;

    var userInfo= wx.getStorageSync('userInfo');
    

    const jsonStr =userInfo
    const list = jsonStr;
    const roomArray = list.map(item => item.room.nickNum);

    for(var i=0;i<list.length;i++){
      if(0==i){

        const data=list[i];
        const be=  data.liveInAt.substring(0, 16);
        const en=  data.liveOutAt.substring(0, 16);
        data.liveInAt=be
        data.liveOutAt=en
        self.setData({
          sleectRoomData:data,
          userInfo:userInfo
        })
        
      }
    }

    const nowTime=this.getNowTime();
    self.setData({
      roomArray:roomArray,
      time:nowTime
    })
  },

   getNowTime() {
    const date = new Date();
  
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    const h = String(date.getHours()).padStart(2, "0");
    const min = String(date.getMinutes()).padStart(2, "0");
  
    return `${y}-${m}-${d} ${h}:${min}`;
  },

  //提交续住信息
  submitExtensionRoom(){

    
    const param = {
      submitPhone:  wx.getStorageSync('phone'),
      hotelId:this.data.sleectRoomData.store.id,
      orderId:this.data.sleectRoomData.id,
      roomId:this.data.sleectRoomData.room.id,
      beginTime:this.data.sleectRoomData.liveInAt+":00",
      endTime: this.data.sleectRoomData.liveOutAt+":00",
      extendStayTime:this.data.time+":00",
      remark:this.data.remark,
      type:1
    }

   Net.requestP("api/extension/room/add", param, false, function (result) {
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

  bindPickerChange: function(e) {
    console.log('picker发送选择改变，携带值为', e.detail.value)

    var self = this;
    const list =self.data.userInfo
    for(var i=0;i<list.length;i++){
      if(e.detail.value==i){
        const data=list[i];
        const be=  data.liveInAt.substring(0, 16);
        const en=  data.liveOutAt.substring(0, 16);
        data.liveInAt=be
        data.liveOutAt=en
        self.setData({
          sleectRoomData:data
        })
        
      }


    }

    this.setData({
      roomIndex: e.detail.value
    })

    console.log(this.data.sleectRoomData)
  },

  handleRemarkValue:function(e){
    this.setData({
      remark: e.detail.value
    });

    // console.log(this.data.remark)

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

  onTimeChange(e) {
    console.log(e.detail.value)
    this.setData({
      time: e.detail.value.formatted1
    })
  },
})