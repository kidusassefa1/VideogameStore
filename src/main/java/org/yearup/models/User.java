package org.yearup.models;

import com.fasterxml.jackson.annotation.JsonIgnore;
import org.yearup.models.authentication.Authority;

import jakarta.persistence.*;
import java.util.HashSet;
import java.util.Objects;
import java.util.Set;

/**
 * A store account. The {@code role} column holds one or more comma-separated roles,
 * which are turned into {@link Authority} objects. A role without the {@code ROLE_}
 * prefix gets it added.
 */
@Entity
@Table(name = "users")
public class User {

   @Id
   @GeneratedValue(strategy = GenerationType.IDENTITY)
   @Column(name = "user_id")
   private int id;

   @Column(name = "username")
   private String username;

   @JsonIgnore
   @Column(name = "hashed_password")
   private String password;

   @Column(name = "role")
   private String role;

   @JsonIgnore
   @Transient
   private boolean activated;

   @Transient
   private Set<Authority> authorities = new HashSet<>();

   @PostLoad
   private void onLoad() {
      this.activated = true;
      if (role != null) {
         this.authorities = new HashSet<>();
         String[] roles = role.split(",");
         for (String r : roles) {
            String authority = r.trim().contains("ROLE_") ? r.trim() : "ROLE_" + r.trim();
            this.authorities.add(new Authority(authority));
         }
      }
   }

   /**
    * Creates an activated user with no fields set.
    */
   public User() {
      this.activated = true;
   }

   /**
    * Creates an activated user.
    *
    * @param id user ID, or zero for a new account
    * @param username login name
    * @param password password, either plain text or already hashed
    * @param authorities comma-separated roles, or {@code null} for none
    */
   public User(int id, String username, String password, String authorities) {
      this.id = id;
      this.username = username;
      this.password = password;
      if(authorities != null) this.setAuthorities(authorities);
      this.activated = true;
   }

   /**
    * Returns the user ID.
    *
    * @return the user ID
    */
   public int getId() {
      return id;
   }

   /**
    * Sets the user ID.
    *
    * @param id the user ID
    */
   public void setId(int id) {
      this.id = id;
   }

   /**
    * Returns the login name.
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
    * Returns the password. It is hashed once the user is saved and is never included
    * in JSON.
    *
    * @return the password
    */
   public String getPassword() {
      return password;
   }

   /**
    * Sets the password.
    *
    * @param password the plain-text or hashed password
    */
   public void setPassword(String password) {
      this.password = password;
   }

   /**
    * Returns whether the account may sign in. Users loaded from the database are
    * always activated.
    *
    * @return {@code true} if the account is activated
    */
   public boolean isActivated() {
      return activated;
   }

   /**
    * Sets whether the account may sign in. Not stored in the database.
    *
    * @param activated {@code true} to activate the account
    */
   public void setActivated(boolean activated) {
      this.activated = activated;
   }

   /**
    * Returns the roles granted to the user.
    *
    * @return the user's authorities
    */
   public Set<Authority> getAuthorities() {
      return authorities;
   }

   /**
    * Replaces the user's authorities. Does not change the stored {@code role} column.
    *
    * @param authorities the new authorities
    */
   public void setAuthorities(Set<Authority> authorities) {
      this.authorities = authorities;
   }

   /**
    * Stores the roles in the {@code role} column and adds each one as an authority.
    * Existing authorities are kept.
    *
    * @param authorities comma-separated roles, such as {@code "USER"} or
    *     {@code "ROLE_ADMIN"}
    */
   public void setAuthorities(String authorities) {
      this.role = authorities;
      String[] roles = authorities.split(",");
      for(String r : roles) {
         addRole(r);
      }
   }

   /**
    * Adds one authority. The {@code ROLE_} prefix is added if it is missing. Does not
    * change the stored {@code role} column.
    *
    * @param role role name, with or without the {@code ROLE_} prefix
    */
   public void addRole(String role)
   {
      String authority = role.trim().contains("ROLE_") ? role.trim() : "ROLE_" + role.trim();
      this.authorities.add(new Authority(authority));
   }

   /**
    * Compares the ID, username, password, activation flag and authorities.
    *
    * @param o object to compare with
    * @return {@code true} if all of those fields are equal
    */
   @Override
   public boolean equals(Object o) {
      if (this == o) return true;
      if (o == null || getClass() != o.getClass()) return false;
      User user = (User) o;
      return id == user.id &&
              activated == user.activated &&
              Objects.equals(username, user.username) &&
              Objects.equals(password, user.password) &&
              Objects.equals(authorities, user.authorities);
   }

   /**
    * Computes a hash code from the same fields used by {@link #equals(Object)}.
    *
    * @return the hash code
    */
   @Override
   public int hashCode() {
      return Objects.hash(id, username, password, activated, authorities);
   }

   /**
    * Describes the user without the password.
    *
    * @return the ID, username, activation flag and authorities
    */
   @Override
   public String toString() {
      return "User{" +
              "id=" + id +
              ", username='" + username + '\'' +
              ", activated=" + activated +
              ", authorities=" + authorities +
              '}';
   }

   /**
    * Returns one of the user's authorities in uppercase. A user with several roles
    * gets whichever the set returns first. Left out of the JSON response.
    *
    * @return a role such as {@code "ROLE_ADMIN"}, or {@code "ROLE_USER"} if the user
    *     has no authorities
    */
   @JsonIgnore
   public String getRole()
   {
      if(authorities.size() > 0)
      {
         for(Authority r: authorities)
         {
            return r.getName().toUpperCase();
         }
      }

      return "ROLE_USER";
   }
}
