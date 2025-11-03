export const formatValue = (value, type) => {
  if (value == null || value === '') return '--';

  switch (type) {
    case 'number':
      return Number(value).toLocaleString('vi-VN');
    case 'currency':
      return Number(value).toLocaleString('vi-VN', {
        style: 'currency',
        currency: 'VND',
      });
    case 'date':
      const date = new Date(value);
      return date.toLocaleDateString('vi-VN', {
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });

      case 'time':
      // Nếu backend trả về "HH:mm:ss" thì chỉ cần cắt chuỗi
      if (typeof value === 'string' && value.length >= 5) {
        return value.slice(0, 5);
      }
      // Nếu backend trả về ISO (ví dụ: "2025-11-01T10:00:00")
      const time = new Date(`1970-01-01T${value}`);
      return time.toLocaleTimeString('vi-VN', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: false,
      });
    default:
      return value;
  }
};