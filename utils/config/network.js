//const baseURL = "https://l0k0.cn/devmarketing/hotel/client/"

// const baseURL = "https://meshapi.wlank.com/api/"

// const baseURL = "https://wp-api.wangpeiaiot.com/hotel/" //测试
const baseURL = "https://api.nexloko.com/v1/"

const smartLockURL = "https://www.commlotus.com/smart-lock/lock-management/"
// const baseURL = "http://192.168.2.91:36115/"
var Util = require('../util')

function checkLogin() {
  const currentStamp = Date.now() / 1000
  var expireStamp = wx.getStorageSync('expireDate')
  if (expireStamp.length === 0) {
    expireStamp = 0
  }
  if (expireStamp === null) {
    expireStamp = 0
  }
  console.log(expireStamp)
  if (expireStamp === 0) {
    console.log("未登录")
    return false
  }
  if (expireStamp > currentStamp) {
    console.log("已登录")
    return true
  } else {
    console.log("未登录")
    return false
  }
}
module.exports = {
  baseURL: baseURL,
  smartLockURL: smartLockURL,
  imageURL: 'https://l0k0.cn/testmarketing/',
  checkLogin: checkLogin,

  request: function (path, parameter, callblock) {
    console.log('path=>' + path + '; 参数 =>', parameter)
    wx.request({
      url: baseURL + path,
      data: parameter,
      method: 'GET',
      success: (res) => {
        console.log(res)
        if (Util.isNull(res.data) === true) {
          return
        }
        let code = res.data.code
        if (code === 4000) {
          typeof callblock == 'function' && callblock(res.data.result)
        } else {
          let msg = res.data.msg
          wx.showToast({
            title: msg.length > 0 ? msg : "请求失败",
            duration: 5000
          })
        }

      }
    })
  },
  requestP: function (path, parameter, isAuthorization, callblock) {
    console.log('path=>' + baseURL + path + '; 参数 =>:')
    console.log(parameter)
    var header = {}
    if (isAuthorization == true) {
      const token = wx.getStorageSync('token')
      // console.log(user)
      header.Token = token
    }
    // console.log(header)
    wx.request({
      url: baseURL + path,
      data: parameter,
      header: header,
      method: 'POST',
      success: (res) => {
        console.log(res)
        let code = res.data.code
        let success = res.data.success
        // wx.hideLoading()
        if (code === 200) {

          console.log('res.data', res.data)


          typeof callblock == 'function' && callblock(res.data)
        } else {
          let msg = res.data.message
          console.log(msg)
          wx.showToast({
            title: msg,
            icon: 'error',
            duration: 3000
          })
        }

      }
    })
  },
  /// 数据上报的接口单独处理
  requestPReply: function (path, parameter, isAuthorization, callblock) {
    console.log('path=>' + baseURL + path + '; 参数 =>:')
    console.log(parameter)
    var header = {}
    if (isAuthorization == true) {
      const token = wx.getStorageSync('token')
      // console.log(user)
      header.Token = token
    }
    // console.log(header)
    wx.request({
      url: baseURL + path,
      data: parameter,
      header: header,
      method: 'POST',
      success: (res) => {
        console.log(res)
        let code = res.data.code
        let success = res.data.success
        wx.hideLoading()
        if (success === true || code === 200) {
          typeof callblock == 'function' && callblock(res.data.data)
        } else {
          let msg = res.data.message
          console.log(msg)
          // wx.showToast({
          //   title: msg.length > 0 ? msg : "请求失败",
          //   icon:'error',
          //   duration: 3000
          // })
        }

      }
    })
  },

  requestSmartP: function (path, parameter, isAuthorization, callblock) {
    console.log('path=>' + path + '; 参数 =>:')
    console.log(parameter)
    var header = {}
    if (isAuthorization == true) {
      header.Authorization = "746fd4ae8809b99051817ceb9a2195ba4eda01e0"
    }
    console.log(header)
    wx.request({
      url: smartLockURL + path,
      data: parameter,
      header: header,
      timeout: 10000,
      method: 'POST',
      success: (res) => {
        console.log(res)
        let code = res.statusCode
        wx.hideLoading()
        if (code === 200) {
          typeof callblock == 'function' && callblock(res.data)
        } else {
          let msg = res.data.message
          wx.showToast({
            title: msg.length > 0 ? msg : "请求失败",
            icon: 'error',
            duration: 3000
          })
        }

      }
    })
  },

  requestPost: function (path, parameter, isAuthorization, callblock) {
    console.log('path=>' + path + '; 参数 =>:')
    console.log(parameter)
    var header = {}
    if (isAuthorization == true) {
      const user = wx.getStorageSync('userInfo')
      // console.log(user)
      header.Authorization = "Bearer " + user.token
    }
    console.log(header)
    wx.request({
      url: baseURL + path,
      data: parameter,
      header: header,
      method: 'POST',
      success: (res) => {
        console.log(res)
        wx.hideLoading()
        typeof callblock == 'function' && callblock(res.data)

      }
    })
  },

  requestPage: function (path, parameter, isAuthorization, callblock) {
    console.log('path=>' + path + '; 参数 =>:')
    console.log(parameter)
    var header = {}
    if (isAuthorization == true) {
      const user = wx.getStorageSync('userInfo')
      // console.log(user)
      header.Authorization = "Bearer " + user.token
    }
    console.log(header)
    wx.request({
      url: baseURL + path,
      data: parameter,
      header: header,
      method: 'POST',
      success: (res) => {
        console.log(res)
        wx.hideLoading()
        let code = res.data.status
        if (code === 0) {
          typeof callblock == 'function' && callblock(res.data.rows)
        } else {
          let msg = res.data.msg
          wx.showToast({
            title: msg.length > 0 ? msg : "请求失败",
            icon: 'error',
            duration: 5000
          })
        }

      }
    })
  },
  uploadFile: function (path, callblock) {
    console.log('path=>' + path)
    var header = {}
    const user = wx.getStorageSync('userInfo')
    header.Authorization = "Bearer " + user.token
    wx.showLoading({
      title: '正在上传',
    })
    wx.uploadFile({
      filePath: path,
      name: 'fileInput',
      header: header,
      url: baseURL + 'Stu_Leave/Upload',
      success: (res) => {
        console.log(res.data)
        var data = JSON.parse(res.data);
        let status = data.status
        console.log(data)
        wx.hideLoading()
        if (status == true) {
          typeof callblock == 'function' && callblock(data.data)
        } else {
          let msg = data.message
          wx.showToast({
            title: msg.length > 0 ? msg : "请求失败",
            icon: 'error',
            duration: 5000
          })
        }


      }
    })
  },

  applyPageParam: function (page, sort, order, wheres) {
    var param = {
      page: page,
      rows: 30,
      sort: sort,
      order: order,
      wheres: JSON.stringify(wheres)
    }
    return param
  }
}