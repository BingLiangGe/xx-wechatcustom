// pages/subPage/cardBind/cardBind.js
const app = getApp()
var BlueTooth = require('../../../utils/BlueTooth/blueTooth.js');
var Const = require('../../../utils/config/Const.js');
var Net = require('../../../utils/config/network');
var NFC = require('../../../utils/config/nfc');
var Array = require('../../../utils/BlueTooth/array');
var windWidth = wx.getSystemInfoSync().windowWidth;
Page({

  /**
   * 页面的初始数据
   */
  data: {
    cards: [
      // {
      //   content: "BBB476AE",
      //   createdAt: "2025-05-22 17:30:02",
      //   createdBy: 25,
      //   deleted: 1,
      //   deviceId: 88,
      //   deviceUuid: "DCDE586A4DAA",
      //   expireTime: null,
      //   id: 11,
      //   num: 0,
      //   openType: 0,
      //   orderId: 103,
      //   pushType: 1,
      //   status: 2,
      //   storeId: 100000000001,
      //   type: 1,
      //   updatedAt: "2025-05-22 17:30:02",
      //   updatedBy: 25,
      // },
      // {
      //   content: "BBB476AE",
      //   createdAt: "2025-05-22 17:30:02",
      //   createdBy: 25,
      //   deleted: 1,
      //   deviceId: 88,
      //   deviceUuid: "DCDE586A4DAA",
      //   expireTime: null,
      //   id: 12,
      //   num: 1,
      //   openType: 0,
      //   orderId: 103,
      //   pushType: 1,
      //   status: 2,
      //   storeId: 100000000001,
      //   type: 2,
      //   updatedAt: "2025-05-22 17:30:02",
      //   updatedBy: 25,
      // }
    ],
    device: null,
    showModal: false,
    editing: false,
    popup: {
      show: false,
      type: 'ble',
      status: 1
    },
    toast: {
      show: false,
      status: 1
    },
    /// 卡证： ID ： 身份证 ’ M1 : 其他卡
    selectedCard: 'ID',
    /// 选中当前凭证对象
    currentCrad: null,


  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const height = app.getSafeHeight()
    this.setData({
      screenWidth: windWidth,
      safeHeight: height
    })
    var device = wx.getStorageSync('device')
    var order = wx.getStorageSync('selectedOrder')
    this.setData({
      order: order,
      device: device
    })
    this.getCardList()
    ///添加监听事件
    BlueTooth.addNotifiction(this.notifiction, this);
    // var self = this;
    // BlueTooth.monitorResultCallback(function (info) {
    //   self.notifiction(info)
    // })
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
    BlueTooth.removeNotifiction(this);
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
  getCardList() {
    var self = this
    const param = {
      storeId: this.data.order.storeId,
      deviceId: this.data.order.roomCO.deviceLockCO.id,
      orderId: this.data.order.orderId
    }
    Net.requestP("room/live/credential/list", param, true, function (result) {
      // console.log("结果")
      // console.log(result)
      const cardKeys = Array.deepFilter(result, card =>
        card.type != 3
      );
      self.addBlankCard(cardKeys)
      // if (cardKeys.length === 0) {
      //   self.setData ({
      //     editing: false
      //   })
      // }
      // self.setData({
      //   cards: cardKeys
      // })
    })
  },

  /// 补充空白卡
  addBlankCard(cards) {
    const idKeys = Array.deepFilter(cards, card =>
      card.type === 1
    );
    if (idKeys.length === 0) {
      cards.push({
        storeId: this.data.order.storeId,
        deviceId: this.data.order.roomCO.deviceLockCO.id,
        orderId: this.data.order.orderId,
        type: 1,
        cardType: "ID",
        id: 0
      })
    }

    const m1Keys = Array.deepFilter(cards, card =>
      card.type === 2
    );
    if (m1Keys.length === 0) {
      cards.push({
        storeId: this.data.order.storeId,
        deviceId: this.data.order.roomCO.deviceLockCO.id,
        orderId: this.data.order.orderId,
        type: 2,
        cardType: "M1",
        id: 0
      })
    }

    this.setData({
      cards: cards
    })
  },
  /// 增加凭证
  addNewCard() {
    this.setData({
      showModal: true
    });
  },

  /// 编辑
  onEditCard() {
    var editing = this.data.editing ? false : true
    this.setData({
      editing: editing
    });
  },

  selectedCard(e) {
    console.log(e)
    this.setData({
      selectedCard: e.currentTarget.dataset.card
    })
  },

  onConfirm() {
    console.log('确认操作');
    this.setData({
      showModal: false
    });
    var newCard = {
      storeId: this.data.order.storeId,
      deviceId: this.data.order.roomCO.deviceLockCO.id,
      orderId: this.data.order.orderId,
      type: this.data.selectedCard == "ID" ? 1 : 2,
      cardType: this.data.selectedCard,
      id: 0
    }
    const results = Array.deepFilter(this.data.cards, card =>
      card.type === newCard.type
    );
    if (results.length > 0) {
      wx.showToast({
        title: '已存在改类型凭证',
        icon: 'error'
      })
      return
    }
    this.data.cards.push(newCard)
    this.setData({
      cards: this.data.cards
    })
    /*
    
    */
  },

  onCancel() {
    console.log('取消操作');
    this.setData({
      showModal: false
    });
  },

  /// 蓝牙绑定
  onBLEBind(e) {
    var card = e.currentTarget.dataset.card
    this.data.currentCrad = card
    this.data.popup.show = true
    this.data.popup.type = 'ble'
    this.data.popup.status = 1
    ///BLUETOOTH
    this.setData({
      popup: this.data.popup
    });
  },
  /// NFC 绑定
  onNFCBind(e) {
    var card = e.currentTarget.dataset.card
    this.data.currentCrad = card
    this.data.popup.show = true
    this.data.popup.type = 'nfc'
    this.data.popup.status = 1
    this.setData({
      popup: this.data.popup
    });
    var self = this
    NFC.initNFC(function (uid) {
      console.log('uid', uid)
      if (self.data.popup.show === true) {
        self.generateBindCard(uid, "NFC")
      }
    })
  },

  onDeleteCard(e) {
    var card = e.currentTarget.dataset.card
    this.data.currentCrad = card
    console.log(card)
    var self = this
    const param = {
      storeId: this.data.order.storeId,
      deviceId: this.data.order.roomCO.deviceLockCO.id,
      orderId: this.data.order.orderId,
      credentialId: card.id
    }
    wx.showModal({
      title: '提示',
      content: '确定要解除绑定？',
      complete: (res) => {
        if (res.confirm) {
          Net.requestP("room/live/credential/delete", param, true, function (result) {
            self.data.toast.show = true
            self.data.toast.status = 1
            self.setData({
              toast: self.data.toast
            })
            self.sendData(result.command.replace(/\s+/g, ''))
          })
        }
      }
    })

  },

  /// 创建凭证对象
  generateBindCard(content, createType) {
    var self = this
    const param = {
      storeId: this.data.currentCrad.storeId,
      deviceId: this.data.currentCrad.deviceId,
      orderId: this.data.currentCrad.orderId,
      type: this.data.currentCrad.cardType,
      createType: createType
    }
    param.credential = content
    console.log("credential", param.credential)

    this.setData({
      credential: param.credential
    });


    const param1 = {
      lockMAC: this.data.device.deviceId.replace(/:/g, "")

    }

    Net.requestP("credential/getCredentialNum", param1, false, function (result) {


      console.log('credentialNum',result)

      param.credentialNum = result

      self.setData({
        credentialNum: param.credentialNum
      });



console.log('generateCredential_param',param)



      Net.requestP("lock/generateCredential", param, false, function (result2) {
        // console.log("结果")
        // console.log(result)
        // self.cardPushResult(result.credentialId, 'PUSH_SUCCESS')
        self.data.currentCrad.id = result2.credentialId
        //self.sendData(result.command)

        self.sendData(result2)
        self.reportCommand(result2)
        /* setTimeout(() => {
           self.hiddenPopup()
         }, 2000)*/
      })

    })




  },

  hiddenPopup() {
    this.data.popup.show = false
    this.setData({
      popup: this.data.popup
    });
  },
  hiddenToast() {
    this.setData({
      showToast: false
    });
  },



  /// ******************************** 蓝牙指令 *******************************************
  /// 发送数据
  sendData: function (command) {
    this.data.device.value = command
    BlueTooth.writeBLECharacteristicValue(this.data.device)
    // wx.showToast({
    //   title: '指令已下发',
    //   icon: 'success'
    // })
  },

  /**
   * 6.2.蓝牙门锁操作上报
   * B1680F9AA30004F4FFFFFFBC04FF150000031501
   */
  reportCommand(content) {
    var self = this
    var lock = this.data.order.roomCO.deviceLockCO
    const param = {
      storeId: this.data.order.storeCO.id,
      deviceId: lock.id,
      content: content
    }
    console.log("上报门锁数据")
    Net.requestPReply("doorlocklog/reply", param, false, function (result) {
      // console.log("结果")
      // console.log(result)
    })
  },

  /**
   * 卡凭证下发成功状态上报
   * @param {*} credentId // type:1 绑卡 2 删卡
   */
  cardPushResult(credentId, data, type) {
    var self = this
    const param = {
      storeId: this.data.order.storeId,
      type: type,
      credentialId: credentId,
      content: data
    }

    console.log('cardPushResult', param)

 


    const param1 = {
      roomNum: this.data.order.roomCO.nickNum,
      status: 1,
      expire: this.data.order.liveOutAt,
      lockId: this.data.order.roomCO.deviceLockCO.id,
      lockMAC: this.data.order.roomCO.deviceLockCO.uuid,
      mac: this.data.credential,
      type: 1,
      credentialNum: this.data.credentialNum
    }





    Net.requestPReply("credential/add", param1, false, function (result) {
      // console.log("结果")
      // console.log(result)
      self.data.popup.status = 2
      self.setData({
        popup: self.data.popup
      });

      self.data.toast.status = 2
      self.setData({
        toast: self.data.toast
      })
      /// 下发成功后获取凭证列表
      self.getCardList()
      setTimeout(() => {
        self.hiddenPopup()
      }, 2000)

    })








    /*
        Net.requestPReply("room/live/credential/reply", param, true, function (result) {
          // console.log("结果")
          // console.log(result)
          self.data.popup.status = 2
          self.setData({
            popup: self.data.popup
          });

          self.data.toast.status = 2
          self.setData({
            toast: self.data.toast
          })
          /// 下发成功后获取凭证列表
          self.getCardList()
          setTimeout(() => {
            self.hiddenPopup()
          }, 2000)

        })*/








    NFC.defineNFC()
  },
  /**
   * 接收监听事件
   */
  notifiction: function (info) {
    console.log('接收通知：');
    console.log('接收通知：', info)
    if (info.name === Const.connectSuccNotifiction) {
      if (info.info.deviceId === this.data.device.deviceId) {
        console.log('连接成功');
      }

    } else if (info.name === Const.disconnectNotifiction) {
      if (info.info.deviceId === this.data.device.deviceId) {
        wx.showToast({
          title: '蓝牙已断开',
          icon: 'error'
        })
        //同时全局数据跟着改变
        console.log('断开连接');
      }
    } else if (info.name === Const.notifySuccNotifiction) {
      console.log('订阅成功');
    } else if (info.name === Const.cmdResultNotifiction) {
      const obj = info.info
      console.log('obj', obj)






      if (obj.event === "other" && obj.cmd === "B1" && obj.execute === "14" && obj.result !== "01") {
        console.log("************************绑卡界面********************")
        /// 其他卡刷卡失败
        if (this.data.popup.type === "ble" && this.data.popup.show === true) {

          const uid = obj.content
         
          this.generateBindCard(uid, "BLUETOOTH")

        }


      } else if (obj.event === "failedCard") {
        console.log("************************绑卡界面********************")
        /// 其他卡刷卡失败
        if (this.data.popup.type === "ble" && this.data.popup.show === true) {

          const uid = obj.content
          this.generateBindCard(uid, "BLUETOOTH")
        }




      } else if (obj.event === "M1" || obj.event === "ID") {
        console.log("************************绑卡界面********************")
        /// 设置凭证成功
        this.reportCommand(obj.data)
        this.cardPushResult(this.data.currentCrad.id, obj.data, 1)
        // this.cardPushResult(this.data.currentCrad.id,"PUSH_SUCCESS")


        console.log("设置凭证成功...*", obj)

        if (obj.data) {}




        //B0 A2 00 00 01 C6 01 070D68FB30ACF7FA9FDA2E83



      } else if (obj.event === "deleteCard") {
        console.log("************************绑卡界面********************")
        // this.cardPushResult(this.data.currentCrad.id,"DEL_SUCCESS")
        this.cardPushResult(this.data.currentCrad.id, obj.data, 2)
      } else if (obj.event === "deleteCardFailed") {
        console.log("************************绑卡界面********************")
        this.cardPushResult(this.data.currentCrad.id, obj.data, 2)
        this.data.toast.show = false
        this.data.toast.status = 1
        this.setData({
          toast: this.data.toast
        })
        wx.showToast({
          title: '删除凭证失败',
          icon: "error"
        })
      }
    }
  },
})