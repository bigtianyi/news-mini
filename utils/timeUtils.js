const TimeUtils = {
  formatTime: function(isoString, language = 'zh') {
    if (!isoString) return '';
    
    const date = new Date(isoString);
    const now = new Date();
    const diff = now - date;
    
    const seconds = Math.floor(diff / 1000);
    const minutes = Math.floor(diff / 60000);
    const hours = Math.floor(diff / 3600000);
    const days = Math.floor(diff / 86400000);
    
    if (seconds < 60) {
      return language === 'zh' ? '刚刚' : 'Just now';
    } else if (minutes < 60) {
      return language === 'zh' ? `${minutes}分钟前` : `${minutes}m ago`;
    } else if (hours < 24) {
      return language === 'zh' ? `${hours}小时前` : `${hours}h ago`;
    } else if (days < 7) {
      return language === 'zh' ? `${days}天前` : `${days}d ago`;
    } else {
      return date.toLocaleDateString();
    }
  },
  
  formatFullTime: function(isoString) {
    if (!isoString) return '';
    const date = new Date(isoString);
    return date.toLocaleString();
  }
};

module.exports = TimeUtils;
