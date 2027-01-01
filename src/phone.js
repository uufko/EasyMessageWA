const digits = text => text.replace(/\D/g, '');

// Alan kodu her zaman "+" ve en çok üç rakamdır.
export const cleanCode = text => `+${digits(text).slice(0, 3)}`;

// "0532 123 45 67" gibi yapıştırılan numaralar sadeleşir. "+" veya "00" ile
// başlayan numara uluslararasıdır ve kendi ülke kodunu taşır.
export const cleanPhone = text => {
  const trimmed = text.trim();
  const number = digits(trimmed);
  if (trimmed.startsWith('+') || trimmed.startsWith('00')) {
    return `+${number.replace(/^0+/, '').slice(0, 15)}`;
  }
  return number.slice(0, 15);
};

// Geçerliyse "+905321234567", değilse null. E.164: en çok 15 rakam.
export const fullNumber = (code, phone) => {
  let number;
  if (phone.startsWith('+')) {
    number = digits(phone);
  } else {
    const country = digits(code);
    // İtalya numaralarında baştaki sıfır numaranın parçasıdır.
    const local = country === '39' ? phone : phone.replace(/^0+/, '');
    if (!country || local.length < 4) {
      return null;
    }
    number = country + local;
  }
  return /^[1-9]\d{7,14}$/.test(number) ? `+${number}` : null;
};

export const chatUrl = (number, message) => {
  const url = `https://wa.me/${digits(number)}`;
  const text = message?.trim();
  return text ? `${url}?text=${encodeURIComponent(text)}` : url;
};
