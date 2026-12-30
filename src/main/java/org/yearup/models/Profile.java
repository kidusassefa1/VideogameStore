package org.yearup.models;

import jakarta.persistence.*;

/**
 * Contact and shipping details for one account. The profile's ID is its owner's user
 * ID, and every text field defaults to an empty string.
 */
@Entity
@Table(name = "profiles")
public class Profile
{
    @Id
    @Column(name = "user_id")
    private int userId;

    @Column(name = "first_name")
    private String firstName = "";

    @Column(name = "last_name")
    private String lastName = "";

    @Column(name = "phone")
    private String phone = "";

    @Column(name = "email")
    private String email = "";

    @Column(name = "address")
    private String address = "";

    @Column(name = "city")
    private String city = "";

    @Column(name = "state")
    private String state = "";

    @Column(name = "zip")
    private String zip = "";

    /**
     * Creates a profile with empty text fields.
     */
    public Profile()
    {
    }

    /**
     * Creates a profile with every field set.
     *
     * @param userId ID of the owning user
     * @param firstName first name
     * @param lastName last name
     * @param phone phone number
     * @param email email address
     * @param address street address
     * @param city city
     * @param state state
     * @param zip postal code
     */
    public Profile(int userId, String firstName, String lastName, String phone, String email, String address, String city, String state, String zip)
    {
        this.userId = userId;
        this.firstName = firstName;
        this.lastName = lastName;
        this.phone = phone;
        this.email = email;
        this.address = address;
        this.city = city;
        this.state = state;
        this.zip = zip;
    }

    /**
     * Returns the ID of the owning user.
     *
     * @return the user ID
     */
    public int getUserId()
    {
        return userId;
    }

    /**
     * Sets the ID of the owning user.
     *
     * @param userId the user ID
     */
    public void setUserId(int userId)
    {
        this.userId = userId;
    }

    /**
     * Returns the first name.
     *
     * @return the first name
     */
    public String getFirstName()
    {
        return firstName;
    }

    /**
     * Sets the first name.
     *
     * @param firstName the first name
     */
    public void setFirstName(String firstName)
    {
        this.firstName = firstName;
    }

    /**
     * Returns the last name.
     *
     * @return the last name
     */
    public String getLastName()
    {
        return lastName;
    }

    /**
     * Sets the last name.
     *
     * @param lastName the last name
     */
    public void setLastName(String lastName)
    {
        this.lastName = lastName;
    }

    /**
     * Returns the phone number.
     *
     * @return the phone number
     */
    public String getPhone()
    {
        return phone;
    }

    /**
     * Sets the phone number.
     *
     * @param phone the phone number
     */
    public void setPhone(String phone)
    {
        this.phone = phone;
    }

    /**
     * Returns the email address.
     *
     * @return the email address
     */
    public String getEmail()
    {
        return email;
    }

    /**
     * Sets the email address.
     *
     * @param email the email address
     */
    public void setEmail(String email)
    {
        this.email = email;
    }

    /**
     * Returns the street address used for shipping.
     *
     * @return the street address
     */
    public String getAddress()
    {
        return address;
    }

    /**
     * Sets the street address used for shipping.
     *
     * @param address the street address
     */
    public void setAddress(String address)
    {
        this.address = address;
    }

    /**
     * Returns the city.
     *
     * @return the city
     */
    public String getCity()
    {
        return city;
    }

    /**
     * Sets the city.
     *
     * @param city the city
     */
    public void setCity(String city)
    {
        this.city = city;
    }

    /**
     * Returns the state.
     *
     * @return the state
     */
    public String getState()
    {
        return state;
    }

    /**
     * Sets the state.
     *
     * @param state the state
     */
    public void setState(String state)
    {
        this.state = state;
    }

    /**
     * Returns the postal code.
     *
     * @return the postal code
     */
    public String getZip()
    {
        return zip;
    }

    /**
     * Sets the postal code.
     *
     * @param zip the postal code
     */
    public void setZip(String zip)
    {
        this.zip = zip;
    }
}
