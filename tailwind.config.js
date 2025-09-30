module.exports = {
  darkMode: 'class', 
  content: [
    './resources/**/*.blade.php',
    './resources/**/*.js',
    './resources/**/*.vue',
  ],
  plugins: [],
  variants: {
    extend: {
      backgroundColor: ['over-dark'],
      textColor: ['over-dark'],
      borderColor: ['over-dark'],
    },
  },
}
