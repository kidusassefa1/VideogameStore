package org.yearup.models.authentication;

/**
 * The request body for {@code POST /login}.
 */
public class LoginDto {

   private String username;
   private String password;

   /**
    * Returns the submitted login name.
    *
    * @return the username
    */
   public String getUsername() {
      return username;
   }

   /**
    * Sets the login name.
    *
    * @param username the username
    */
   public void setUsername(String username) {
      this.username = username;
   }

   /**
    * Returns the submitted plain-text password.
    *
    * @return the password
    */
   public String getPassword() {
      return password;
   }

   /**
    * Sets the plain-text password.
    *
    * @param password the password
    */
   public void setPassword(String password) {
      this.password = password;
   }

   /**
    * Describes the request. The result includes the plain-text password, so it should
    * not be logged.
    *
    * @return the username and password
    */
   @Override
   public String toString() {
      return "LoginDTO{" +
              "username='" + username + '\'' +
              ", password='" + password + '\'' +
              '}';
   }
}
