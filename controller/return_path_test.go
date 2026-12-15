package controller

import (
	"testing"

	"github.com/QuantumNous/new-api/setting/system_setting"
	"github.com/stretchr/testify/assert"
)

func TestPaymentReturnPathUsesDefaultDashboardRoutes(t *testing.T) {
	previousAddress := system_setting.ServerAddress
	system_setting.ServerAddress = "https://dashboard.example.com/"
	t.Cleanup(func() { system_setting.ServerAddress = previousAddress })

	assert.Equal(
		t,
		"https://dashboard.example.com/wallet?pay=success",
		paymentReturnPath("/wallet?pay=success"),
	)
	assert.Equal(
		t,
		"https://dashboard.example.com/usage-logs",
		paymentReturnPath("/usage-logs"),
	)
}

func TestStripeWalletOrderReturn(t *testing.T) {
	previousAddress := system_setting.ServerAddress
	system_setting.ServerAddress = "https://dashboard.example.com/base/"
	t.Cleanup(func() { system_setting.ServerAddress = previousAddress })
	req := StripePayRequest{ReturnToOrder: true}
	success, cancel := req.returnURLs("ref_123&other=1")
	assert.Equal(t, "https://dashboard.example.com/base/wallet?order=ref_123%26other%3D1", success)
	assert.Equal(t, success+"&checkout=cancelled", cancel)
	req.SuccessURL = "https://dashboard.example.com/custom"
	custom, fallback := req.returnURLs("ref_1")
	assert.Equal(t, req.SuccessURL, custom)
	assert.Equal(t, "https://dashboard.example.com/base/wallet?order=ref_1&checkout=cancelled", fallback)
	req.ReturnToOrder = false
	custom, fallback = req.returnURLs("ref_1")
	assert.Equal(t, req.SuccessURL, custom)
	assert.Empty(t, fallback)
}
