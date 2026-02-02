
// 主入口：在启动蓝牙搜索前调用此函数
function handleStartDiscovery() {
  this.checkBluetoothAdapterAndPermissions();
}

// 1. 检查蓝牙适配器和权限状态
function checkBluetoothAdapterAndPermissions() {
  const that = this;
  
  // 检查蓝牙适配器是否可用（通常在 onShow/onLoad 中初始化）
  wx.openBluetoothAdapter({
    success: () => {
      // 蓝牙适配器已打开，继续检查位置权限
      that.checkLocationPermission();
    },
    fail: (err) => {
      // 蓝牙未开启或不支持
      wx.showToast({
        title: '请确保手机蓝牙已打开',
        icon: 'none'
      });
      console.error('蓝牙适配器打开失败', err);
    }
  });
}

// 2. 检查地理位置权限状态
function checkLocationPermission() {
  const that = this;
  
  wx.getSetting({
    success: (res) => {
      const authStatus = res.authSetting['scope.userLocation'];
      
      if (authStatus === true) {
        // 状态 A: 已授权，直接开始搜索
        console.log('位置权限已授权，开始搜索蓝牙');
        
      } else if (authStatus === false) {
        // 状态 B: 已拒绝授权 (可能已勾选“不再询问”，尤其是在 Android 上)
        that.showPermissionDeniedModal();
        
      } else {
        // 状态 C: 首次请求授权 (authStatus 为 undefined 或 null)
        that.requestLocationPermission();
      }
    },
    fail: (err) => {
      console.error('获取设置失败', err);
    }
  });
}

// 3. 首次请求授权
function requestLocationPermission() {
  const that = this;
  
  wx.authorize({
    scope: 'scope.userLocation',
    success: () => {
      // 用户同意授权，开始搜索
    },
    fail: (err) => {
      // 用户拒绝授权
      console.error('用户拒绝授权地理位置', err);
      that.showPermissionDeniedModal();
    }
  });
}

// 4. 权限被拒绝后的引导弹窗
function showPermissionDeniedModal() {
  const that = this;
  
  wx.showModal({
    title: '权限申请',
    content: '搜索附近蓝牙设备需要地理位置权限，请前往设置开启。',
    confirmText: '去设置',
    cancelText: '取消',
    success: (res) => {
      if (res.confirm) {
        // 引导用户跳转到设置页
        wx.openSetting({
          success: (settingRes) => {
            if (settingRes.authSetting['scope.userLocation']) {
              
            } else {
              wx.showToast({
                title: '权限未授予，无法搜索',
                icon: 'none'
              });
            }
          }
        });
      }
    }
  });
}


module.exports = {
  handleStartDiscovery: handleStartDiscovery,
  checkBluetoothAdapterAndPermissions:checkBluetoothAdapterAndPermissions,
  checkLocationPermission: checkLocationPermission,
  requestLocationPermission: requestLocationPermission,
 
}