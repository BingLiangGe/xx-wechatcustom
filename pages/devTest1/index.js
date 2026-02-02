// pages/SubPages/nfcPage/nfcPage.js
var NFC = require('../../utils/nfc/nfc');

Page({

  /**
   * 页面的初始数据
   */
  data: {
    items: [
      {
        name: '升级卡',
        subtitle: '制作升级卡',
        id: 'new'
      },
      {
        name: '老化测试卡',
        subtitle: '制作老化测试卡F9',
        id: 'F9'
      },
      {
        name: '制作F1测试卡',
        subtitle: '制作测试卡F1',
        id: 'F1'
      },
      {
        name: '制作F2测试卡',
        subtitle: '制作测试卡F2',
        id: 'F2'
      },
      {
        name: '制作F3测试卡',
        subtitle: '制作测试卡F3',
        id: 'F3'
      },
      {
        name: '制作F4测试卡',
        subtitle: '制作测试卡F4',
        id: 'F4'
      },
      {
        name: '清空卡片',
        subtitle: '清空卡片',
        id: 'Delete'
      }
    ],
    selectedItem: null
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {
    wx.setNavigationBarTitle({
      title: 'NFC制卡',
    })
    var self = this
    NFC.initNFC(function () {
      self.writeCard()
    })
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {
    NFC.onUnload()
  },

  /// 点击制卡操作
  didTapRow(e) {
    const item = e.currentTarget.dataset.item
    console.log(item.name)
    wx.showNavigationBarLoading()
    this.setData ({
      selectedItem: item
    })
    wx.setNavigationBarTitle({
      title: '检测中...',
    })
    
    wx.showToast({
      title: '请将房卡靠近NFC感应区',
      icon: "loading"
    })

    this.writeCard()
  },

  /// 退出制卡
  closeWriteCard: function() {
    wx.setNavigationBarTitle({
      title: 'NFC制卡',
    })
    wx.hideNavigationBarLoading()
    this.setData ({
      selectedItem: null
    })
  },
  /// 制卡
  writeCard: function () {
    if (this.data.selectedItem === null) {
      return
    }
    switch (this.data.selectedItem.id) {
      case 'new':
        {
          NFC.writeUpgradeCard(5,0, function() {
            wx.showToast({
              title: '写入成功',
            })
          })
          break
        }
      case 'F9':
        {
          NFC.weiteFCard(5,0, 'F9',function() {
            wx.showToast({
              title: '制作成功',
            })
          })
          break
        }
      case 'F1':
        {
          NFC.weiteFCard(5,0, 'F1',function() {
            wx.showToast({
              title: '制作成功',
            })
          })
          break
        }
      case 'F2':
        {
          NFC.weiteFCard(5,0, 'F2',function() {
            wx.showToast({
              title: '制作成功',
            })
          })
          break
        }
      case 'F3':
        {
          NFC.weiteFCard(5,0, 'F3',function() {
            wx.showToast({
              title: '制作成功',
            })
          })
          break
        }

        case 'F4':
        {
          NFC.weiteFCard(5,0, 'F4',function() {
            wx.showToast({
              title: '制作成功',
            })
          })
          break
        }

      case 'Delete':
        {
          NFC.clearAllBlock()
          break
        }
        default:
          break
    }
  }
})