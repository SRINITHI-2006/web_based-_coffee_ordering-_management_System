package com.smartcoffeehub.dto;

public class BookingRequest {
    private Long tableId;
    private Integer tableNumber;
    private String bookingDatetime;
    private Integer durationHours;
    private Integer partySize;

    // Getters & Setters for tableNumber
    public Integer getTableNumber() { return tableNumber; }
    public void setTableNumber(Integer tableNumber) { this.tableNumber = tableNumber; }

    // ... existing getters & setters for other fields
    public Long getTableId() { return tableId; }
    public void setTableId(Long tableId) { this.tableId = tableId; }
    public String getBookingDatetime() { return bookingDatetime; }
    public void setBookingDatetime(String bookingDatetime) { this.bookingDatetime = bookingDatetime; }
    public Integer getDurationHours() { return durationHours; }
    public void setDurationHours(Integer durationHours) { this.durationHours = durationHours; }
    public Integer getPartySize() { return partySize; }
    public void setPartySize(Integer partySize) { this.partySize = partySize; }
}