

var Net = require('../../../utils/config/network');

const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    remark: '',
    showModal: false,
    replaceItems: [
      {
        name: '房间有异味',
        id:'1'
      },
      {
        name: '不想要靠路边的',
        id:'2'
      },
      {
        name: '太吵了',
        id:'3'
      },
      {
        name: '光线不好',
        id:'4'
      },
      {
        name: '客控不好使',
        id:'5'
      },
      {
        name: '设备坏的',
        id:'6'
      },
      {
        name: '换大一点的房间',
        id:'7'
      },
      {
        name: '没有热水',
        id:'8'
      },
      {
        name: '其他',
        id:'9'
      }
    ],
    selectedReplace: {
      name: '',
      id:'0'
    },
    tempSelectedReplace: {
      name: '房间有异味',
      id:'1'
    },

    sleectRoomData:{},
    userInfo:{}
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

    // const nowTime=this.getNowTime();
    // self.setData({
    //   roomArray:roomArray,
    //   time:nowTime
    // })


  },

  handleRemarkValue:function(e){
    this.setData({
      remark: e.detail.value
    });

    // console.log(this.data.remark)

  },



  //提交续住信息
  submitReplaceRoom(){

    
    const param = {
      submitPhone:  wx.getStorageSync('phone'),
      hotelId:this.data.sleectRoomData.store.id,
      orderId:this.data.sleectRoomData.id,
      roomId:this.data.sleectRoomData.room.id,
      beginTime:this.data.sleectRoomData.liveInAt+":00",
      endTime: this.data.sleectRoomData.liveOutAt+":00",
      remark:this.data.remark,
      type:3,
      reason:this.data.selectedReplace.name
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
  onReplae() {
    console.log(this.data.selectedReplace.name)
    this.setData({ tempSelectedReplace: this.data.selectedReplace });
    this.setData({ showModal: true });
  },

  onConfirm() {
    console.log('确认操作');
    this.setData({ selectedReplace: this.data.tempSelectedReplace });
    this.setData({ showModal: false });
  },

  onCancel() {
    console.log('取消操作');
    this.setData({ showModal: false });
  },

  hiddenModal() {
    this.setData({ showModal: false });
  },

  onSelectedReplace(e) {
    const item = e.currentTarget.dataset.item
    this.setData({ tempSelectedReplace: item });
  }
})