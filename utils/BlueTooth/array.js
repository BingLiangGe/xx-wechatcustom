var handle;

const app = getApp()

  // 添加深度查找支持
  function deepFilter(arr, conditionFn) {
    return arr.filter(item => conditionFn(item));
  }

  module.exports = {
  deepFilter: deepFilter,
  // inArray: inArray,
  inArray: function(arr, key, val) {
    for (let i = 0; i < arr.length; i++) {
      if (arr[i][key] === val) {
        return i;
      }
    }
    return -1;
  },

  objInArray: function(arr, key, value) {
    for (let i = 0; i < arr.length; i++) {
      if (arr[i][key] === value) {
        return arr[i];
      }
    }
    return undefined;
  },

  objectCopy: function(obj) {
    var device = this.objInArray(app.globalData.devices, 'deviceId', obj.deviceId);
    const keys = Object.keys(obj);
    for (let i = 0; i < keys.length; i++)
    {
      const key = keys[i];
      device[key] = obj[key];
    }
  }


}