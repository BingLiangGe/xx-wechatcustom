// pages/subPage/passwordSet/passwordSet.js
var Net = require('../../../utils/config/network');
var BlueTooth = require('../../../utils/BlueTooth/blueTooth.js');
var Const = require('../../../utils/config/Const.js');
var Array = require('../../../utils/BlueTooth/array');
const app = getApp()
Page({

  /**
   * 页面的初始数据
   */
  data: {
    value1: '',
    value2: '',
    value3: '',
    value4: '',
    value5: '',
    value6: '',
    focus1: true,
    focus2: false,
    focus3: false,
    focus4: false,
    focus5: false,
    focus6: false,
    passwordCard: null,
    toast: {
      show: false,
      status: 1
    }
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    const height = app.getSafeHeight()
    this.setData({
      safeHeight: height
    })
    ///添加监听事件
    BlueTooth.addNotifiction(this.notifiction, this);
    var device = wx.getStorageSync('device')
    var order = wx.getStorageSync('selectedOrder')
    this.setData({
      order: order,
      device: device
    })
    this.getCardList()

    var self = this;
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
   * ******************* 密码处理 *************************
   */
  onInput1(e) {
    this.setData({
      value1: e.detail.value
    });
    if (e.detail.value) this.setData({
      focus2: true
    });
  },
  onInput2(e) {
    const value = e.detail.value;
    this.setData({
      value2: value
    });
    if (value === '') {
      this.setData({
        focus1: true,
        value1: ''
      });
    } else {
      this.setData({
        focus3: true
      });
    }
  },
  onInput3(e) {
    const value = e.detail.value;
    this.setData({
      value3: value
    });
    if (value === '') {
      this.setData({
        focus2: true,
        value2: ''
      });
    } else {
      this.setData({
        focus4: true
      });
    }
  },
  onInput4(e) {
    const value = e.detail.value;
    this.setData({
      value4: value
    });
    if (value === '') {
      this.setData({
        focus3: true,
        value3: ''
      });
    } else {
      this.setData({
        focus5: true
      });
    }
  },
  onInput5(e) {
    const value = e.detail.value;
    this.setData({
      value5: value
    });
    if (value === '') {
      this.setData({
        focus4: true,
        value4: ''
      });
    } else {
      this.setData({
        focus6: true
      });
    }
  },
  // 重复实现onInput2到onInput5
  onInput6(e) {
    const value = e.detail.value;
    this.setData({
      value6: value
    });
    if (value === '') {
      this.setData({
        focus5: true,
        value5: ''
      });
    } else {
      // 输入完成处理
      const code = Object.values(this.data)
        .slice(0, 6).join('');
      console.log('完整验证码:', code);
    }
  },
  /// 获取密码凭证
  getCardList() {
    var self = this
    const param = {
      storeId: this.data.order.storeId,
      deviceId: this.data.order.roomCO.deviceLockCO.id,
      orderId: this.data.order.orderId
    }
    Net.requestP("room/live/credential/list", param, true, function (result) {
      // console.log("结果")
      console.log('passKeyresult', result)
      const passKey = Array.deepFilter(result, card =>
        card.type === 3
      );
      if (passKey.length > 0) {
        const values = passKey[0].content.split('');
        console.log(values)
        self.setData({
          value1: values[0],
          value2: values[1],
          value3: values[2],
          value4: values[3],
          value5: values[4],
          value6: values[5],
          passwordCard: passKey[0]
        })
      } else {
        self.setData({
          value1: '',
          value2: '',
          value3: '',
          value4: '',
          value5: '',
          value6: '',
          passwordCard: null
        })
      }
    })
  },


  hiddenToast() {
    this.setData({
      showToast: false
    });
  },
  /// 重置密码/删除凭证
  resetPassword() {
    if (this.data.passwordCard === null) {
      wx.showToast({
        title: '当前没有密码凭证',
        icon: 'error'
      })
      return
    }

    var self = this
    const param = {
      storeId: this.data.order.storeId,
      deviceId: this.data.order.roomCO.deviceLockCO.id,
      orderId: this.data.order.orderId,
      credentialId: this.data.passwordCard.id
    }
    wx.showModal({
      title: '提示',
      content: '确定要重置密码？',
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
  /// 确认
  sure() {
    // 输入完成处理
    const code = Object.values(this.data)
      .slice(0, 6).join('');
    console.log('完整验证码:', code);
    if (this.data.passwordCard != null) {
      wx.showToast({
        title: '只能设置一个密码凭证',
        icon: 'error'
      })
      return
    }
    if (code.length < 6) {
      wx.showToast({
        title: '密码长度不对',
        icon: 'error'
      })
      return
    }
    this.generatePassword(code)
  },
  /// 创建密码凭证
  generatePassword(password) {
    var self = this
    const param = {
      storeId: this.data.order.storeId,
      deviceId: this.data.order.roomCO.deviceLockCO.id,
      orderId: this.data.order.orderId
    }
    param.type = "PASSWORD"
    param.credential = password

    console.log('param', param)





    const param1 = {
      lockMAC: this.data.device.deviceId.replace(/:/g, "")

    }

    Net.requestP("credential/getCredentialNum", param1, false, function (result) {
      param.credentialNum = result

      self.setData({
        credentialNum: param.credentialNum
      });


      console.log('generateCredential_param', param)


      Net.requestP("lock/generateCredential", param, false, function (result2) {
        console.log('密码：', result2)
        self.data.toast.show = true
        self.data.toast.status = 1
        param.id = result2.credentialId
        self.setData({
          toast: self.data.toast
        })
        self.data.passwordCard = param
        setTimeout(() => {

        }, 2000)

        // self.sendData(result.command)
        self.sendData(result2)

      })

    })






    /*
        Net.requestP("lock/generateCredential", param, false, function (result) {
          // console.log("结果")
           console.log('密码：',result)
          self.data.toast.show = true
          self.data.toast.status = 1
          param.id = result.credentialId
          self.setData({
            toast: self.data.toast
          })
          self.data.passwordCard = param
          setTimeout(() => {

          }, 2000)

         // self.sendData(result.command)
          self.sendData(result)

        })*/
  },
  /// ******************************** 蓝牙指令 *******************************************
  /// 发送数据
  sendData: function (command) {

    this.data.device.value = command

    console.log('command', this.data.device)
    BlueTooth.writeBLECharacteristicValue(this.data.device)

    this.reportCommand(command)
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
   * @param {*} credentId  // type:1 绑卡 2 删卡
   */
  cardPushResult(credentId, data, type) {
    var self = this
    const param = {
      storeId: this.data.order.storeId,
      type: type,
      credentialId: credentId,
      content: data
    }
 
    const param1 = {
      roomNum: this.data.order.roomCO.nickNum,
      status: 1,
      expire: this.data.order.liveOutAt,
      lockId: this.data.order.roomCO.deviceLockCO.id,
      lockMAC: this.data.order.roomCO.deviceLockCO.uuid,
      mac: this.data.passwordCard.credential,
      type: 2,
      credentialNum: this.data.credentialNum
    }
 

    Net.requestPReply("credential/add", param1, false, function (result) {
      // console.log("结果")
      // console.log(result)
      /// 下发成功后获取凭证列表
      self.getCardList()
      self.data.toast.show = true
      self.data.toast.status = 2
      self.setData({
        toast: self.data.toast
      })

    })










    /*

        Net.requestPReply("room/live/credential/reply", param, true, function (result) {
          // console.log("结果")
          // console.log(result)
          /// 下发成功后获取凭证列表
          self.getCardList()
          self.data.toast.show = true
          self.data.toast.status = 2
          self.setData({
            toast: self.data.toast
          })

        })*/
  },
  /**
   * 接收监听事件
   */
  notifiction: function (info) {
    console.log('接收通知：');
    // console.log(info)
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
      // this.openBluetoothAdapter();
    } else if (info.name === Const.notifySuccNotifiction) {
      console.log('订阅成功');
    } else if (info.name === Const.cmdResultNotifiction) {
      const obj = info.info
      // this.reportCommand(obj.data)
      if (obj.event === "password") {
        console.log("************************设置密码成功********************")
        /// 设置密码成功
        // this.cardPushResult(this.data.passwordCard.id,"PUSH_SUCCESS")

        this.reportCommand(obj.data)
        this.cardPushResult(this.data.passwordCard.id, obj.data, 1)
      } else if (obj.event === "deleteCard") {
        console.log("************************密码界面********************")
        // this.cardPushResult(this.data.passwordCard.id,"DEL_SUCCESS")
        this.cardPushResult(this.data.passwordCard.id, obj.data, 2)
        this.reportCommand(obj.data)
      } else if (obj.event === "deleteCardFailed") {
        console.log("************************密码界面********************")
        this.cardPushResult(this.data.passwordCard.id, obj.data, 2)
        this.reportCommand(obj.data)
        this.data.toast.show = false
        this.data.toast.status = 1
        this.setData({
          toast: this.data.toast
        })
        wx.showToast({
          title: '删除密码凭证失败',
          icon: "error"
        })
      }

    }
  },
})