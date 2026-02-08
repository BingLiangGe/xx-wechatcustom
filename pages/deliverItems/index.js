// pages/chatsa/vipCategoryDetail/vipCategoryDetail.js
var Net = require('../../utils/config/network');


const app = getApp();
 
Page({
  /**
   * 页面的初始数据
   */
  data: {
    mess: '',
    data: '16:50',
    content: [
      {
        id: 0,
        text: '您好，请问有什么需要帮助的',
        type:0,
        time: '16:50'
      },
      {
        id: 2,
        text: '',
        type:3,
        contentArr: [{"content":"快捷帮助"},{"content":"送水"},{"content":"送牙刷"},{"content":"送毛巾"}],
        time: '16:50'
      },
 
    ], 

    // content: [
    //   {
    //     id: 0,
    //     text: '您好，请问有什么需要帮助的',
    //     status:0,
    //   },
    //   {
    //     id: 1,
    //     text: '1123',
    //     status:1,
    //   },
    //   {
    //     id: 2,
    //     text: '',
    //     status:3,
    //     contentArr: [{"content":"快捷帮助"},{"content":"送水"},{"content":"送牙刷"},{"content":"送毛巾"}]
    //   },
 
    // ], 
    mineAvatorSrc:
      '/images/image.jpg',
    himAvatorSrc:
      'https://tse4-mm.cn.bing.net/th/id/OIP-C.PobTVuzuQy7tAZtvVEc3VQAAAA?rs=1&pid=ImgDetMain',
      himAvatorSrc1:
      '/images/image.jpg',
    inputMessage: '',
    toBottom: '', // 用于控制滚动
    keepFocus: false, // 添加这个数据属性
    scrollTop: 0,
    keyboardHeight: 0,
    fontSizeScale: 1, // 添加字体缩放比例数据
    loading: false,
    pageNum: 1, // 添加页码控制,
    positionTop: 0,
    scrollViewHeight: 0,
    sleectRoomData:{},
    charRecordList:[],
    charTimer:null
  },

  getChatRecordList(){
    var self = this;
    const param = {
      phone:  wx.getStorageSync('phone'),
      hotelId:this.data.sleectRoomData.store.id,
    }

   Net.requestP("api/chat/record/list", param, false, function (result) {
      console.log(result);

      if(result.code==200){

        console.log(result.data)
        self.setData({
          content:result.data
        })
         
      }
   })


  },
   
 
  //查看明细
  selectHelp: function (e) {
    console.log(e)
    const content = e.currentTarget.dataset.content;
    console.log(content)

    const selectedOrderData=wx.getStorageSync('selectedOrderData');

    //这里把发送的消息发送到后台
    var self = this;
    const param = {
      phone:  wx.getStorageSync('phone'),
      hotelId:this.data.sleectRoomData.store.id,
      text:content,
      orderId:selectedOrderData.id
    }

   Net.requestP("api/chat/customer/", param, false, function (result) {
      console.log(result);
      if(result.code==200){
         
      }
   })


    if(content==="快捷帮助"){

    }else{

    

    const newMessage = {
      id: 1,
      text: content,
      type:1
    };
 
    this.setData(
      {
        content: [...this.data.content, newMessage],
        inputMessage: '',
        keepFocus: true, // 保持输入框焦点
      },
      () => {
        this.scrollToBottom();
      }
    );


    //这里请求发送给后台
    // this.timer = setTimeout(() => {
    //   console.log('5 秒到了，执行任务');
      
    //   const newMessage = {
    //     id: 9,
    //     text: '好的，立马处理',
    //     type:0
    //   };
   
    //   this.setData(
    //     {
    //       content: [...this.data.content, newMessage],
    //       inputMessage: ''
    //     },
    //     () => {
    //       this.scrollToBottom();
    //     }
    //   );

    // }, 2000);


    }

  },


  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    // 初始化字体大小
    this.setData({
      fontSizeScale: app.globalData.fontSizeScale,
    });
 
 
    setTimeout(() => {
      this.scrollToBottom();
    }, 50);
    // 监听键盘高度变化
    wx.onKeyboardHeightChange((res) => {
      const keyboardHeight = res.height;
      this.setData({
        keyboardHeight,
      });
    });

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
          sleectRoomData:data
        })
      }
    }

    
    this.charTimer = setInterval(() => {
      self.getChatRecordList()

    }, 500);

  


  },
  // 滑动到顶部
  handleScrollToupper() {
    if (this.data.loading) return; // 防止重复加载
 
    // console.log('滑动到顶部');
    // this.setData({
    //   loading: true,
    // });
 
    // // 记录当前第一条消息的位置
    // const currentFirstMessage = this.data.content[0];
 
    // setTimeout(() => {
    //   // 模拟获取历史消息
    //   const historyMessages = [
    //     {
    //       id: 1,
    //       text: '这是历史消息1',
    //     },
    //     {
    //       id: 0,
    //       text: '这是历史消息2',
    //     },
    //     {
    //       id: 1,
    //       text: '这是历史消息3',
    //     },
    //     {
    //       id: 0,
    //       text: '这是历史消息4',
    //     },
    //     // ... 更多历史消息
    //   ];
 
    //   this.setData(
    //     {
    //       content: [...historyMessages, ...this.data.content],
    //       loading: false,
    //       pageNum: this.data.pageNum + 1,
    //     },
    //   );
    // }, 1000);
  },
  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() { },
 
  /**
   * 生命周期函数--监听页面显示
   */
  onShow() { },
 
  // 发送消息
  sendMess() {
    if (!this.data.inputMessage.trim()) return;
 
    const newMessage = {
      id: 1,
      text: this.data.inputMessage,
      type:1
    };
 
    

      //这里把发送的消息发送到后台
      var self = this;
      const param = {
        phone:  wx.getStorageSync('phone'),
        hotelId:this.data.sleectRoomData.store.id,
        text:this.data.inputMessage
      }
  
     Net.requestP("api/chat/customer/", param, false, function (result) {
        console.log(result);
        if(result.code==200){
           
        }
     })

     self.getChatRecordList()

     self.setData(
      {
        content: [...self.data.content, newMessage],
        inputMessage: '',
        keepFocus: true, // 保持输入框焦点
      },
      () => {
        self.scrollToBottom();
      }
    );

  },
 
  // 添加滚动到底部的方法
  scrollToBottom() {
    this.setData({
      scrollTop: 99999999,
    });
  },
  onFocus() {
    this.scrollToBottom();
  },
  // 输入事件处理
  onInput(e) {
    this.setData({
      inputMessage: e.detail.value,
    });
  },
 
  onUnload() {
    // 页面卸载时移除监听
    wx.offKeyboardHeightChange();
    // 页面释放时清理定时器
    if (this.charTimer) {
      clearInterval(this.charTimer);
      this.charTimer = null;
    }

  },
});