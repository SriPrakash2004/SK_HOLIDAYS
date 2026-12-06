(() => {
  const form = document.querySelector('[data-booking-form]');
  if (!form) return;

  const calendar = form.querySelector('[data-booking-calendar]');
  const daysContainer = calendar.querySelector('[data-calendar-days]');
  const title = calendar.querySelector('[data-calendar-title]');
  const status = form.querySelector('[data-form-status]');
  const calendarStatus = calendar.querySelector('[data-calendar-status]');
  const dateField = form.elements.travelDate;
  const returnDate = form.elements.returnDate;
  const returnDateField = form.querySelector('[data-return-date-field]');
  const tripTypeField = form.elements.tripType;
  const submitButton = form.querySelector('[data-booking-submit]');
  const selectedLabel = calendar.querySelector('[data-selected-date]');
  const dateFormatter = new Intl.DateTimeFormat('en-IN', { dateStyle: 'long' });
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  let visibleMonth = new Date(today.getFullYear(), today.getMonth(), 1);
  let bookedDates = new Set();
  let bookedRanges = [];
  let availabilityReady = false;
  let requestSequence = 0;

  const toDateString = (date) => {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
  };
  const isValidDate = (value) => {
    if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false;
    const parsed = new Date(`${value}T00:00:00`);
    return !Number.isNaN(parsed.getTime()) && toDateString(parsed) === value;
  };
  const isDateBooked = (date) =>
    bookedDates.has(date) || bookedRanges.some((range) => date >= range.start && date <= range.end);
  const setStatus = (message, isSuccess = false) => {
    status.textContent = message;
    status.classList.toggle('is-success', isSuccess);
  };
  const isSameMonth = (first, second) =>
    first.getFullYear() === second.getFullYear() && first.getMonth() === second.getMonth();
  const lastBookableMonth = new Date(today.getFullYear(), today.getMonth() + 11, 1);
  const lastBookableDate = new Date(today.getFullYear(), today.getMonth() + 12, 0);

  const updateReturnDateField = () => {
    const isRoundTrip = tripTypeField.value === 'Round trip';
    returnDateField.hidden = !isRoundTrip;
    returnDate.required = isRoundTrip;
    returnDate.min = dateField.value || toDateString(today);
    returnDate.max = toDateString(lastBookableDate);
    if (!isRoundTrip) returnDate.value = '';
    if (returnDate.value && returnDate.value < returnDate.min) returnDate.value = '';
  };

  const renderCalendar = () => {
    title.textContent = new Intl.DateTimeFormat('en-IN', { month: 'long', year: 'numeric' }).format(visibleMonth);
    daysContainer.replaceChildren();
    submitButton.disabled = !availabilityReady;
    calendar.querySelector('[data-calendar-prev]').disabled = isSameMonth(visibleMonth, today);
    calendar.querySelector('[data-calendar-next]').disabled = visibleMonth >= lastBookableMonth;

    const offset = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), 1).getDay();
    const dayCount = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 0).getDate();
    for (let index = 0; index < offset; index += 1) {
      const empty = document.createElement('span');
      empty.className = 'calendar-day is-empty';
      empty.setAttribute('aria-hidden', 'true');
      daysContainer.append(empty);
    }

    for (let day = 1; day <= dayCount; day += 1) {
      const date = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth(), day);
      const dateString = toDateString(date);
      const isBooked = isDateBooked(dateString);
      const unavailable = isBooked || date < today || !availabilityReady;
      const button = document.createElement('button');
      button.className = 'calendar-day';
      button.type = 'button';
      button.textContent = String(day);
      button.disabled = unavailable;
      button.setAttribute('aria-label', `${dateFormatter.format(date)}${isBooked ? ', unavailable' : ''}`);
      button.setAttribute('aria-pressed', String(dateString === dateField.value));
      if (dateString === dateField.value) button.classList.add('is-selected');
      if (!unavailable) {
        button.addEventListener('click', () => {
          dateField.value = dateString;
          selectedLabel.textContent = `Selected date: ${dateFormatter.format(date)}`;
          updateReturnDateField();
          renderCalendar();
        });
      }
      daysContainer.append(button);
    }
  };

  const loadAvailability = async () => {
    availabilityReady = false;
    calendarStatus.classList.remove('is-error');
    calendarStatus.textContent = 'Loading availability…';
    renderCalendar();
    const sequence = ++requestSequence;
    try {
      const availabilityUrl = new URL('availability.json', window.location.href);
      availabilityUrl.searchParams.set('refresh', String(Date.now()));
      const response = await fetch(availabilityUrl, { cache: 'no-store' });
      if (!response.ok) throw new Error(`Availability file could not be loaded (${response.status}).`);
      const result = await response.json();
      const ranges = result && result.bookedRanges !== undefined ? result.bookedRanges : [];
      if (
        !result ||
        !Array.isArray(result.bookedDates) ||
        !Array.isArray(ranges) ||
        !result.bookedDates.every(isValidDate) ||
        !ranges.every(
          (range) =>
            range &&
            isValidDate(range.start) &&
            isValidDate(range.end) &&
            range.start <= range.end
        )
      ) {
        throw new Error('Availability file has an invalid format.');
      }
      if (sequence !== requestSequence) return;
      bookedDates = new Set(result.bookedDates);
      bookedRanges = ranges;
      availabilityReady = true;
      calendarStatus.textContent = 'Choose an open date. Booked dates are maintained manually.';
      renderCalendar();
    } catch (error) {
      if (sequence !== requestSequence) return;
      bookedDates = new Set();
      bookedRanges = [];
      availabilityReady = true;
      calendarStatus.textContent = 'Could not load the booked dates file. All future dates are shown as open.';
      calendarStatus.classList.add('is-error');
      setStatus('Availability could not be checked. Please update availability.json and confirm the date by phone.', false);
      console.error(error);
      renderCalendar();
    }
  };

  const getDatesInRange = (start, end) => {
    const dates = [];
    for (const date = new Date(`${start}T00:00:00`); toDateString(date) <= end; date.setDate(date.getDate() + 1)) {
      dates.push(toDateString(date));
    }
    return dates;
  };

  const requestedDestination = new URLSearchParams(window.location.search).get('destination');
  if (requestedDestination && !form.elements.destination.value) {
    form.elements.destination.value = requestedDestination.trim().replace(/\s+/g, ' ');
  }

  calendar.querySelector('[data-calendar-prev]').addEventListener('click', () => {
    if (isSameMonth(visibleMonth, today)) return;
    visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() - 1, 1);
    loadAvailability();
  });
  calendar.querySelector('[data-calendar-next]').addEventListener('click', () => {
    visibleMonth = new Date(visibleMonth.getFullYear(), visibleMonth.getMonth() + 1, 1);
    loadAvailability();
  });
  tripTypeField.addEventListener('change', updateReturnDateField);
  updateReturnDateField();

  document.querySelectorAll('[data-destination]').forEach((route) => {
    route.addEventListener('click', () => {
      form.elements.destination.value = route.dataset.destination || '';
      setStatus(`Destination set to ${form.elements.destination.value}. Complete the trip details to continue.`, true);
      document.querySelector('#booking').scrollIntoView({ behavior: 'smooth', block: 'start' });
      window.setTimeout(() => form.elements.destination.focus(), 450);
    });
  });

  form.addEventListener('submit', (event) => {
    event.preventDefault();
    if (!availabilityReady) {
      setStatus('Please wait for the calendar to load before requesting a date.');
      return;
    }
    if (!form.checkValidity()) {
      form.reportValidity();
      return;
    }

    const values = {
      pickup: form.elements.pickup.value.trim(),
      destination: form.elements.destination.value.trim(),
      travelDate: dateField.value,
      returnDate: tripTypeField.value === 'Round trip' ? returnDate.value : ''
    };
    if (!isValidDate(values.travelDate) || (values.returnDate && !isValidDate(values.returnDate))) {
      setStatus('Choose a travel date and, for a round trip, a valid return date.');
      return;
    }
    if (values.returnDate && values.returnDate < values.travelDate) {
      setStatus('Return date must be on or after the travel date.');
      return;
    }
    if (!values.returnDate && isDateBooked(values.travelDate)) {
      setStatus('That date is unavailable. Please choose another open date.');
      return;
    }
    if (
      values.returnDate &&
      getDatesInRange(values.travelDate, values.returnDate).some(isDateBooked)
    ) {
      setStatus('One or more dates in that round trip are unavailable. Please choose another date range.');
      return;
    }
    if (values.pickup.toLocaleLowerCase() === values.destination.toLocaleLowerCase()) {
      setStatus('Pickup location and destination cannot be the same.');
      form.elements.destination.focus();
      return;
    }

    const config = window.SK_HOLIDAYS_CONFIG || {};
    if (!/^\d{11,15}$/.test(config.whatsappNumber || '')) {
      setStatus('WhatsApp is not configured. Please call SK Holidays on 7395877421 or 9965044821.');
      return;
    }

    const message = [
      'Hello SK Holidays, I would like to enquire about a cab.',
      '',
      '*Trip details*',
      `Name: ${form.elements.customerName.value.trim()}`,
      `Phone: ${form.elements.customerPhone.value.trim()}`,
      `Pickup: ${values.pickup}`,
      `Destination: ${values.destination}`,
      `Trip type: ${tripTypeField.value}`,
      `Travel date: ${values.travelDate}`,
      ...(values.returnDate ? [`Return date: ${values.returnDate}`] : []),
      `Pickup time: ${form.elements.pickupTime.value}`,
      `Passengers: ${form.elements.passengers.value} (excluding driver)`,
      ...(form.elements.details.value.trim()
        ? [`Additional details: ${form.elements.details.value.trim()}`]
        : []),
      '',
      'Please confirm availability and fare. I understand this is an enquiry, not a confirmed booking.'
    ].join('\n');
    const whatsappUrl = `https://wa.me/${config.whatsappNumber}?text=${encodeURIComponent(message)}`;
    const whatsappWindow = window.open(whatsappUrl, '_blank');
    if (whatsappWindow) {
      whatsappWindow.opener = null;
      setStatus('WhatsApp opened with your trip details. Review the message and tap Send to submit your enquiry.', true);
    } else {
      setStatus('Opening WhatsApp with your trip details. Review the message and tap Send to submit your enquiry.', true);
      window.location.assign(whatsappUrl);
    }
  });

  loadAvailability();
})();
