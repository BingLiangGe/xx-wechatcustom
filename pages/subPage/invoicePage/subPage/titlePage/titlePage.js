
var Net = require('../../../../../utils/config/network');


Page({

  /**
   * 页面的初始数据
   */
  data: {
    titles: [
      {
        name: '深圳洛克技术有限公司',
        id: '9969852111314JJKD'
      },
      {
        name: '深圳雅哈设计有限公司',
        id: '9969852111314JJHT'
      },
    ],

    selectedTitle: {
      name: '深圳洛克技术有限公司',
      id: '9969852111314JJKD'
    },

    billCompanyList:[]
  },

  getBillCompanyList(){
    var self = this
    const param = {
      phone:  wx.getStorageSync('phone')
    }

   Net.requestP("api/bill/company/list", param, false, function (result) {
      console.log(result);

      if(result.code==200){
        
      self.setData ({
        billCompanyList: result.data
      })
      }
   })

   var billCompanyId=wx.getStorageSync('billCompanyId')
    if(billCompanyId){
      // this.setData({
      //   selectedFormat:billCompanyId
      // })

      self.setData({
        selectedTitle: {
          name: '深圳洛克技术有限公司',
          id: billCompanyId
        }
      })
    }


  },

  onSelectTitle(e){
    var self = this
    var item = e.currentTarget.dataset.id;

    self.setData({
      selectedTitle: {
        name: '深圳洛克技术有限公司',
        id: item.id
      }
    })

    
    wx.setStorageSync('billCompanyName', item.name)
    wx.setStorageSync('billCompanyId', item.id)
    console.log(e)
  },

  /**
   * 生命周期函数--监听页面加载
   */
  onLoad(options) {

    this.getBillCompanyList();

    
  },

  /**
   * 生命周期函数--监听页面初次渲染完成
   */
  onReady() {

    this.getBillCompanyList();
  },

  /**
   * 生命周期函数--监听页面显示
   */
  onShow() {
    this.getBillCompanyList();
    
  },

  /**
   * 生命周期函数--监听页面隐藏
   */
  onHide() {
    this.getBillCompanyList();
  },

  /**
   * 生命周期函数--监听页面卸载
   */
  onUnload() {

  },

  importInvoice() {
    // wx.chooseInvoice(function (res) {

    // })

    // wx.chooseInvoiceTitle( function (res) {
      
    // })

    var self = this

     // 用户同意，调用 chooseInvoiceTitle
     wx.chooseInvoiceTitle({
      success(res) {
      //   {
      //     "errMsg": "chooseInvoiceTitle:ok",
      //     "bankName": "兴业银行",
      //     "title": "耐克澌",
      //     "taxNumber": "ddd",
      //     "companyAddress": "sss",
      //     "type": "0",
      //     "bankAccount": "33333334556",
      //     "telephone": "18679232128"
      // }

      //这里添加到后台去

        console.log(res);
        console.log('选中的发票抬头：', res.title);
        // 处理发票抬头信息，例如保存到数据库等

        
        const param = {
          phone:  wx.getStorageSync('phone'),
          name:res.title,
          taxNumber:res.taxNumber,
          address:res.companyAddress,
          companyPhone:res.telephone,
          bankName: res.bankName,
          bankCardNumber:res.bankAccount

        }

        Net.requestP("api/bill/company/add", param, false, function (result) {
            console.log(result);

            if(result.code==200){

              wx.showToast({
                title: '导入成功',
              })
            }
        }) 


      },
      fail(err) {
        console.error('选择发票抬头失败', err);
      }
    });

  },

  onAddTitle() {
    wx.navigateTo({
      url: '/pages/subPage/invoicePage/subPage/titlePage/subPage/addPage',
    })
  }
})